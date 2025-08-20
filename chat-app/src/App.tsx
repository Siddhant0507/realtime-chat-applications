import { Provider } from 'react-redux';
import { store } from './store';
import { ChatApp } from './components/ChatApp';

function App() {
  return (
    <Provider store={store}>
      <ChatApp />
    </Provider>
  );
}

export default App;
