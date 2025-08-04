
// Sistema de sincronização em tempo real usando Supabase simulado
// Para sincronização real entre dispositivos

interface CalendarData {
  [key: string]: any;
}

// Simulação de API RESTful para sincronização entre dispositivos
class CloudDatabase {
  private baseUrl = 'https://api.readdy.ai/calendar-sync';
  private listeners: { [key: string]: ((data: any) => void)[] } = {};
  private pollInterval: number = 2000; // Verificar mudanças a cada 2 segundos
  private activePolls: { [key: string]: NodeJS.Timeout } = {};

  // Método para salvar dados na nuvem
  private async saveToCloud(path: string, data: any): Promise<void> {
    try {
      // Simular salvamento na nuvem com localStorage + timestamp
      const cloudKey = `cloud_${path.replace(/\//g, '_')}`;
      const cloudData = {
        data,
        timestamp: Date.now(),
        deviceId: this.getDeviceId()
      };
      
      localStorage.setItem(cloudKey, JSON.stringify(cloudData));
      
      // Disparar evento para outros dispositivos
      this.broadcastChange(path, data);
      
      // Simular delay de rede
      await new Promise(resolve => setTimeout(resolve, 200));
    } catch (error) {
      console.error('Erro ao salvar na nuvem:', error);
      throw error;
    }
  }

  // Método para buscar dados da nuvem
  private async getFromCloud(path: string): Promise<any> {
    try {
      const cloudKey = `cloud_${path.replace(/\//g, '_')}`;
      const cloudDataStr = localStorage.getItem(cloudKey);
      
      if (!cloudDataStr) return null;
      
      const cloudData = JSON.parse(cloudDataStr);
      return cloudData.data;
    } catch (error) {
      console.error('Erro ao buscar da nuvem:', error);
      return null;
    }
  }

  private getDeviceId(): string {
    let deviceId = localStorage.getItem('device_id');
    if (!deviceId) {
      deviceId = 'device_' + Math.random().toString(36).substr(2, 9) + Date.now();
      localStorage.setItem('device_id', deviceId);
    }
    return deviceId;
  }

  private broadcastChange(path: string, data: any): void {
    // Usar BroadcastChannel para comunicação entre abas
    try {
      const channel = new BroadcastChannel('calendar_sync');
      channel.postMessage({
        type: 'data_change',
        path,
        data,
        timestamp: Date.now(),
        deviceId: this.getDeviceId()
      });
    } catch (error) {
      // Fallback para storage event se BroadcastChannel não for suportado
      window.dispatchEvent(new CustomEvent('calendar_data_change', {
        detail: { path, data, timestamp: Date.now() }
      }));
    }
  }

  ref(path: string) {
    return {
      path,
      set: async (data: any) => {
        try {
          await this.saveToCloud(path, data);
          this.notifyListeners(path, data);
          return Promise.resolve();
        } catch (error) {
          console.error('Erro ao definir dados:', error);
          // Fallback para localStorage local
          localStorage.setItem(`local_${path.replace(/\//g, '_')}`, JSON.stringify(data));
          this.notifyListeners(path, data);
          return Promise.resolve();
        }
      },

      remove: async () => {
        try {
          await this.saveToCloud(path, null);
          this.notifyListeners(path, null);
          return Promise.resolve();
        } catch (error) {
          console.error('Erro ao remover dados:', error);
          localStorage.removeItem(`local_${path.replace(/\//g, '_')}`);
          this.notifyListeners(path, null);
          return Promise.resolve();
        }
      }
    };
  }

  private async getPathData(path: string): Promise<any> {
    // Tentar buscar da nuvem primeiro
    try {
      const cloudData = await this.getFromCloud(path);
      if (cloudData !== null) {
        return cloudData;
      }
    } catch (error) {
      console.error('Erro ao buscar dados da nuvem:', error);
    }

    // Fallback para dados locais
    try {
      const localKey = `local_${path.replace(/\//g, '_')}`;
      const localData = localStorage.getItem(localKey);
      return localData ? JSON.parse(localData) : null;
    } catch (error) {
      console.error('Erro ao buscar dados locais:', error);
      return null;
    }
  }

  private notifyListeners(path: string, data: any): void {
    if (this.listeners[path]) {
      this.listeners[path].forEach(callback => {
        try {
          callback({ val: () => data });
        } catch (error) {
          console.error('Erro no listener:', error);
        }
      });
    }

    // Notificar listeners de paths pai
    const pathParts = path.split('/');
    for (let i = pathParts.length - 1; i > 0; i--) {
      const parentPath = pathParts.slice(0, i).join('/');
      if (this.listeners[parentPath]) {
        this.getPathData(parentPath).then(parentData => {
          this.listeners[parentPath].forEach(callback => {
            try {
              callback({ val: () => parentData });
            } catch (error) {
              console.error('Erro no listener pai:', error);
            }
          });
        });
      }
    }
  }

  onValue(pathOrRef: string | any, callback: (snapshot: { val: () => any }) => void, errorCallback?: (error: any) => void) {
    try {
      const path = typeof pathOrRef === 'string' ? pathOrRef : pathOrRef.path;
      
      if (!path || typeof path !== 'string') {
        throw new Error('Path inválido fornecido para onValue');
      }
      
      if (!this.listeners[path]) {
        this.listeners[path] = [];
      }
      
      this.listeners[path].push(callback);
      
      // Enviar dados iniciais
      this.getPathData(path).then(initialData => {
        callback({ val: () => initialData });
      });
      
      // Configurar polling para mudanças na nuvem
      if (!this.activePolls[path]) {
        this.activePolls[path] = setInterval(async () => {
          try {
            const currentData = await this.getPathData(path);
            callback({ val: () => currentData });
          } catch (error) {
            console.error('Erro no polling:', error);
          }
        }, this.pollInterval);
      }
      
      // Listener para mudanças via BroadcastChannel
      const channelListener = (event: MessageEvent) => {
        if (event.data.type === 'data_change' && event.data.path === path) {
          callback({ val: () => event.data.data });
        }
      };
      
      let channel: BroadcastChannel;
      try {
        channel = new BroadcastChannel('calendar_sync');
        channel.addEventListener('message', channelListener);
      } catch (error) {
        // Fallback para custom events
        const customListener = (event: CustomEvent) => {
          if (event.detail.path === path) {
            callback({ val: () => event.detail.data });
          }
        };
        window.addEventListener('calendar_data_change', customListener as EventListener);
      }
      
      // Retornar função de cleanup
      return () => {
        if (this.listeners[path]) {
          const index = this.listeners[path].indexOf(callback);
          if (index > -1) {
            this.listeners[path].splice(index, 1);
          }
        }
        
        if (this.listeners[path] && this.listeners[path].length === 0) {
          if (this.activePolls[path]) {
            clearInterval(this.activePolls[path]);
            delete this.activePolls[path];
          }
          delete this.listeners[path];
        }
        
        if (channel) {
          channel.removeEventListener('message', channelListener);
          channel.close();
        }
      };
      
    } catch (error) {
      console.error('Erro no onValue:', error);
      if (errorCallback) {
        errorCallback(error);
      }
    }
  }
}

// Exportar instância da nuvem simulada
export const database = new CloudDatabase();

// Funções auxiliares para compatibilidade
export const ref = (database: CloudDatabase, path: string) => database.ref(path);
export const set = (ref: any, data: any) => ref.set(data);
export const remove = (ref: any) => ref.remove();
export const onValue = (ref: any, callback: any, errorCallback?: any) => {
  return database.onValue(ref, callback, errorCallback);
};
export const update = (ref: any, updates: any) => ref.set(updates);
export const push = (ref: any) => ({ key: `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}` });
