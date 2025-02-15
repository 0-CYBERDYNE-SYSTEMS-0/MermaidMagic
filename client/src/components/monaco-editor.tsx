useEffect(() => {
    // Configure Monaco Editor workers
    window.MonacoEnvironment = {
      getWorkerUrl: function(_, label) {
        return `data:text/javascript;charset=utf-8,${encodeURIComponent(`
          self.MonacoEnvironment = {
            baseUrl: 'https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/'
          };
          importScripts('https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs/base/worker/workerMain.js');`
        )}`;
      }
    };

    monaco.languages.register({ id: 'mermaid' });
}, []);