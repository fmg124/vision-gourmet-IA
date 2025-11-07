
import React, { useState, useCallback, useEffect } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { AnalysisResult } from './components/AnalysisResult';
import { RestaurantList } from './components/RestaurantList';
import { Chatbot } from './components/Chatbot';
import { Loader } from './components/Loader';
import { analyzeFoodImage, findRestaurants } from './services/geminiService';
import { useGeolocation } from './hooks/useGeolocation';
import type { FoodAnalysis, RestaurantData, AppTab } from './types';
import { DishIcon, MessageIcon } from './components/Icon';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>('analyzer');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<FoodAnalysis | null>(null);
  const [restaurants, setRestaurants] = useState<RestaurantData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const { location, error: locationError, requestLocation } = useGeolocation();

  useEffect(() => {
    requestLocation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleImageChange = (file: File) => {
    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImageDataUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
    setAnalysis(null);
    setRestaurants(null);
    setError(null);
  };

  const handleAnalysis = useCallback(async () => {
    if (!imageFile || !imageDataUrl) {
      setError('Por favor, selecciona una imagen primero.');
      return;
    }

    if (!location && !locationError) {
      setError('Esperando datos de ubicación. Por favor, concede permiso si se solicita.');
      requestLocation();
      return;
    }
    
    if (locationError) {
      setError(`Error de ubicación: ${locationError}. No se pueden encontrar restaurantes cercanos.`);
    }

    setIsLoading(true);
    setError(null);
    setAnalysis(null);
    setRestaurants(null);

    try {
      const base64Data = imageDataUrl.split(',')[1];
      const analysisResult = await analyzeFoodImage(base64Data);
      setAnalysis(analysisResult);

      if (location && analysisResult.dishName) {
        const restaurantData = await findRestaurants(analysisResult.dishName, location);
        setRestaurants(restaurantData);
      } else if (!location) {
        console.warn("Ubicación no disponible, omitiendo la búsqueda de restaurantes.");
      }

    } catch (err) {
      console.error(err);
      setError('No se pudo analizar la imagen. Por favor, inténtalo de nuevo.');
    } finally {
      setIsLoading(false);
    }
  }, [imageFile, imageDataUrl, location, locationError, requestLocation]);

  const renderContent = () => {
    if (activeTab === 'analyzer') {
      return (
        <div className="w-full max-w-5xl mx-auto p-4 md:p-6 space-y-6">
          <ImageUploader onImageChange={handleImageChange} imageUrl={imageDataUrl} />
          {imageDataUrl && (
            <button
              onClick={handleAnalysis}
              disabled={isLoading}
              className="w-full bg-brand-primary hover:bg-indigo-500 disabled:bg-base-300 text-white font-bold py-3 px-4 rounded-lg transition-colors flex items-center justify-center text-lg"
            >
              {isLoading ? 'Analizando...' : 'Analizar Plato'}
            </button>
          )}

          {error && <div className="text-red-400 text-center p-4 bg-red-900/50 rounded-lg">{error}</div>}
          
          {isLoading && <Loader />}
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {analysis && <AnalysisResult analysis={analysis} />}
            {restaurants && <RestaurantList data={restaurants} />}
          </div>
        </div>
      );
    }
    return <Chatbot />;
  };

  return (
    <div className="min-h-screen bg-base-100 text-content-100 font-sans">
      <Header />
      <main className="pb-24">
        {renderContent()}
      </main>
       <nav className="fixed bottom-0 left-0 right-0 bg-base-200 border-t border-base-300 md:hidden z-50">
          <div className="flex justify-around items-center h-16">
            <button
              onClick={() => setActiveTab('analyzer')}
              className={`flex flex-col items-center justify-center space-y-1 w-full h-full transition-colors ${activeTab === 'analyzer' ? 'text-brand-primary' : 'text-content-200'}`}
            >
              <DishIcon className="h-6 w-6" />
              <span className="text-xs font-medium">Analizador</span>
            </button>
            <button
              onClick={() => setActiveTab('chatbot')}
              className={`flex flex-col items-center justify-center space-y-1 w-full h-full transition-colors ${activeTab === 'chatbot' ? 'text-brand-primary' : 'text-content-200'}`}
            >
              <MessageIcon className="h-6 w-6" />
              <span className="text-xs font-medium">Chatbot</span>
            </button>
          </div>
        </nav>
      <div className="hidden md:block fixed top-1/2 -translate-y-1/2 left-4">
        <div className="flex flex-col gap-4 bg-base-200 p-2 rounded-lg shadow-lg">
           <button onClick={() => setActiveTab('analyzer')} className={`p-3 rounded-md transition-colors ${activeTab === 'analyzer' ? 'bg-brand-primary text-white' : 'bg-base-300 hover:bg-brand-primary/50 text-content-200'}`} title="Analizador de Comida">
             <DishIcon className="w-6 h-6" />
           </button>
           <button onClick={() => setActiveTab('chatbot')} className={`p-3 rounded-md transition-colors ${activeTab === 'chatbot' ? 'bg-brand-primary text-white' : 'bg-base-300 hover:bg-brand-primary/50 text-content-200'}`} title="Chatbot">
              <MessageIcon className="w-6 h-6" />
           </button>
        </div>
      </div>
    </div>
  );
};

export default App;
