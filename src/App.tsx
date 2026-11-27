import { ChatWidget } from './components/ChatWidget';

function App() {
  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-4">
        Демо-страница AI-виджета
      </h1>
      <p className="text-gray-600">
        Виджет в правом нижнем углу. Попробуйте разные темы.
      </p>

      {/* Передаем тему под твой стиль */}
      <ChatWidget
        theme={{
          primaryColor: '#8B5CF6', // Твой фиолетовый
          greeting: 'Привет! Я AI-помощник Ирины. Расскажу об услугах, покажу примеры работ и помогу связаться. С чего начнем? 😊',
          title: 'AI-помощник Ирины',
        }}
      />
    </div>
  );
}

export default App;