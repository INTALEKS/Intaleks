"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface Step {
  number: number;
  label: string;
}

interface StepProgressProps {
  steps: Step[];
  currentStep: number;
  completedSteps: number[];
  maxNavigableStep: number;
  onStepClick: (stepNumber: number) => void;
}

export function StepProgress({ steps, currentStep, completedSteps, maxNavigableStep, onStepClick }: StepProgressProps) {
  return (
    <div className="w-full overflow-x-auto md:overflow-visible py-6 px-2">
      <div className="flex items-center min-w-max md:min-w-0 md:w-full mx-auto gap-2 md:gap-0 max-w-4xl">
        {steps.map((step, index) => {
          const isCompleted = completedSteps.includes(step.number);
          const isCurrent = currentStep === step.number;
          const isLast = index === steps.length - 1;
          const isNavigable = step.number <= maxNavigableStep;

          return (
            <div key={step.number} className={cn("flex items-center gap-2 md:gap-0 md:min-w-0", !isLast && "md:flex-1")}>
              <button
                type="button"
                onClick={() => onStepClick(step.number)}
                disabled={!isNavigable}
                aria-current={isCurrent ? "step" : undefined}
                aria-label={`Go to step ${step.number}: ${step.label}`}
                className={cn("flex flex-col items-center gap-2 md:min-w-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-4", isNavigable ? "cursor-pointer" : "cursor-not-allowed")}
              >
                <div className={cn("w-8 h-8 md:w-10 md:h-10 rounded-sm flex items-center justify-center transition-all duration-300 shrink-0", isCompleted ? "bg-blue-500" : isCurrent ? "bg-blue-100 border-2 border-blue-500" : "bg-gray-200", isNavigable && !isCurrent && "hover:ring-2 hover:ring-blue-300")}>
                  <div className={cn("w-4 h-4 md:w-5 md:h-5 rounded-full flex items-center justify-center", isCompleted ? "bg-white" : "bg-transparent")}>
                    <Check className={cn("w-3 h-3 md:w-4 md:h-4", isCompleted ? "text-blue-500" : "text-gray-400")} />
                  </div>
                </div>
                <span className={cn("text-xs md:text-sm text-center whitespace-nowrap md:whitespace-normal md:leading-tight", isCompleted || isCurrent ? "text-gray-900 font-medium" : "text-gray-500")}>
                  <span className="hidden sm:inline">{step.number}. </span>
                  {step.label}
                </span>
              </button>
              {!isLast && <div className={cn("h-0.5 w-4 md:w-auto md:min-w-3 md:flex-1 md:mx-2 lg:mx-4 transition-colors duration-300", isCompleted ? "bg-blue-500" : "bg-gray-200")} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}
