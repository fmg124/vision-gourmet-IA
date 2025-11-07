
import React from 'react';
import type { RestaurantData } from '../types';
import { MapPinIcon } from './Icon';

interface RestaurantListProps {
  data: RestaurantData;
}

export const RestaurantList: React.FC<RestaurantListProps> = ({ data }) => {
  if (!data || (!data.summary && data.locations.length === 0)) {
    return null;
  }
  
  return (
    <div className="space-y-6">
       <h2 className="text-2xl font-bold text-center text-brand-secondary">Encuéntralo Cerca</h2>
      <div className="bg-base-200 p-4 rounded-lg shadow-md">
        <p className="text-content-200 italic mb-4">{data.summary}</p>
        
        {data.locations.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-content-100">Ubicaciones Sugeridas:</h3>
            {data.locations.map((chunk, index) => (
              chunk.maps ? (
                <a
                  key={index}
                  href={chunk.maps.uri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block p-3 bg-base-300 hover:bg-brand-primary/20 rounded-lg transition-colors"
                >
                  <div className="flex items-center">
                    <MapPinIcon className="w-5 h-5 text-brand-primary mr-3 flex-shrink-0" />
                    <span className="font-medium text-content-100">{chunk.maps.title}</span>
                  </div>
                </a>
              ) : null
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
