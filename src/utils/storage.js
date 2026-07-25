const STORAGE_KEY = 'mapa_visao_historico_v1';

export const getHistory = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Erro ao ler histórico de testes:', error);
    return [];
  }
};

export const saveTestResult = (testResult) => {
  try {
    const history = getHistory();
    // Avoid duplicate saves if test with same ID exists
    const existingIndex = history.findIndex(item => String(item.id) === String(testResult.id));
    let newHistory;
    if (existingIndex >= 0) {
      newHistory = [...history];
      newHistory[existingIndex] = testResult;
    } else {
      newHistory = [testResult, ...history];
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newHistory));
    return newHistory;
  } catch (error) {
    console.error('Erro ao salvar resultado do teste:', error);
    return getHistory();
  }
};

export const deleteTestResult = (id) => {
  try {
    const history = getHistory();
    const filtered = history.filter(item => String(item.id) !== String(id));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    return filtered;
  } catch (error) {
    console.error('Erro ao excluir teste:', error);
    return getHistory();
  }
};

export const clearAllHistory = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
    return [];
  } catch (error) {
    console.error('Erro ao limpar histórico:', error);
    return [];
  }
};
