import React, { useEffect, useState } from 'react';
import { CheckCircle, Circle, Sparkles } from 'lucide-react';

const STEPS = [
  { label: 'Understanding your event requirements', icon: '🧠' },
  { label: 'Searching matching venues in database', icon: '🏛️' },
  { label: 'Generating personalised budget plan', icon: '💰' },
  { label: 'Building your event checklist', icon: '✅' },
];

export default function AiLoadingSteps() {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep(prev => (prev < STEPS.length - 1 ? prev + 1 : prev));
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center py-16 px-4">
      {/* Animated icon */}
      <div className="relative mb-8">
        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center">
          <Sparkles className="w-10 h-10 text-primary animate-pulse" />
        </div>
        <div className="absolute inset-0 rounded-full border-2 border-primary/30 animate-ping" />
      </div>

      <h2 className="font-display text-2xl md:text-3xl font-bold text-dark mb-2 text-center">
        AI is planning your event
      </h2>
      <p className="text-muted text-center mb-10 max-w-sm">
        Our intelligent planner is analysing your requirements and finding the best matches.
      </p>

      <div className="w-full max-w-sm space-y-4">
        {STEPS.map((step, idx) => {
          const isCompleted = idx < currentStep;
          const isActive = idx === currentStep;
          return (
            <div
              key={idx}
              className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-500 ${
                isActive ? 'bg-primary/8 scale-105' : isCompleted ? 'opacity-70' : 'opacity-40'
              }`}
            >
              {isCompleted ? (
                <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
              ) : isActive ? (
                <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin flex-shrink-0" />
              ) : (
                <Circle className="w-5 h-5 text-gray-300 flex-shrink-0" />
              )}
              <span className={`text-sm font-medium ${isActive ? 'text-primary' : 'text-dark'}`}>
                {step.label}
              </span>
              <span className="ml-auto text-lg">{step.icon}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
