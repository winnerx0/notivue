import { BotIcon } from "lucide-react";

const AIWaitingIndicator = () => {
  return (
    <div className="flex gap-4 justify-start">
      <div className="flex-shrink-0">
        <div className="w-8 h-8 bg-border rounded-full flex items-center justify-center">
          <BotIcon className="w-4 h-4 text-primary" />
        </div>
      </div>
      <div className="max-w-[70%] rounded-2xl px-4 py-3 bg-background border shadow-sm">
        <div className="flex items-center gap-1">
          <div className="flex space-x-1">
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-100"></div>
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-200"></div>
          </div>
          <span className="text-sm text-gray-500 ml-2">AI is thinking...</span>
        </div>
      </div>
    </div>
  );
};

export default AIWaitingIndicator