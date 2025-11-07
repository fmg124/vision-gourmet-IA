
import React from 'react';
import type { FoodAnalysis } from '../types';
import { CheckIcon, FlameIcon, HeartIcon, ListIcon, RecipeIcon } from './Icon';

interface AnalysisResultProps {
  analysis: FoodAnalysis;
}

const Card: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({ title, icon, children }) => (
    <div className="bg-base-200 p-4 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold text-content-100 flex items-center mb-3">
            {icon}
            <span className="ml-2">{title}</span>
        </h3>
        {children}
    </div>
);

export const AnalysisResult: React.FC<AnalysisResultProps> = ({ analysis }) => {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-center text-brand-secondary">{analysis.dishName}</h2>
      
      <div className="space-y-4">
        <Card title="Ingredientes" icon={<ListIcon className="w-5 h-5 text-brand-secondary" />}>
          <ul className="list-disc list-inside text-content-200 space-y-1">
            {analysis.ingredients.map((item, index) => <li key={index}>{item}</li>)}
          </ul>
        </Card>
        
        <Card title="Receta" icon={<RecipeIcon className="w-5 h-5 text-brand-secondary" />}>
          <ol className="list-decimal list-inside text-content-200 space-y-2">
            {analysis.recipe.map((step, index) => <li key={index}>{step}</li>)}
          </ol>
        </Card>
        
        <Card title="Beneficios para la Salud" icon={<HeartIcon className="w-5 h-5 text-brand-secondary" />}>
           <ul className="space-y-2 text-content-200">
            {analysis.benefits.map((benefit, index) => (
              <li key={index} className="flex items-start">
                <CheckIcon className="w-4 h-4 text-brand-secondary flex-shrink-0 mt-1 mr-2" />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </Card>
        
        <Card title="Valor Calórico" icon={<FlameIcon className="w-5 h-5 text-brand-secondary" />}>
          <p className="text-content-200">{analysis.calories}</p>
        </Card>
      </div>
    </div>
  );
};
