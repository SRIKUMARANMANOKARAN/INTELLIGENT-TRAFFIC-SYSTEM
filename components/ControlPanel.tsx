
import React from 'react';
import { TrafficState, SignalPhase } from '../types';
import { BrainCircuitIcon, TimerIcon, TrafficLightIcon, UsersIcon, CarIcon, BotMessageSquareIcon } from './Icons';

interface ControlPanelProps {
  trafficState: TrafficState;
  isAiEnabled: boolean;
  setIsAiEnabled: (enabled: boolean) => void;
  isLoading: boolean;
  aiLog: string[];
}

const InfoCard: React.FC<{ icon: React.ReactNode; title: string; value: string | number; colorClass: string }> = ({ icon, title, value, colorClass }) => (
    <div className={`bg-gray-800 p-2 rounded-lg flex items-center gap-2 border-l-4 ${colorClass}`}>
        <div className="text-xl">{icon}</div>
        <div>
            <p className="text-xs text-gray-400">{title}</p>
            <p className="font-bold text-base">{value}</p>
        </div>
    </div>
);

const AIToggle: React.FC<{ isAiEnabled: boolean; setIsAiEnabled: (enabled: boolean) => void; isLoading: boolean; }> = ({ isAiEnabled, setIsAiEnabled, isLoading }) => (
    <div className="flex items-center justify-between bg-gray-800 p-3 rounded-lg">
        <div className="flex items-center gap-2">
            <BrainCircuitIcon className="w-6 h-6 text-cyan-400"/>
            <span className="font-bold">AI Optimization</span>
        </div>
        <button
            onClick={() => setIsAiEnabled(!isAiEnabled)}
            className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors ${isAiEnabled ? 'bg-cyan-500' : 'bg-gray-600'}`}
            disabled={isLoading}
        >
            <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${isAiEnabled ? 'translate-x-6' : 'translate-x-1'}`}/>
        </button>
    </div>
);

const ControlPanel: React.FC<ControlPanelProps> = ({ trafficState, isAiEnabled, setIsAiEnabled, isLoading, aiLog }) => {
    const { phase, timer, sensorData } = trafficState;
    const totalVehicles = sensorData.north + sensorData.south + sensorData.east + sensorData.west;
    
    const phaseColor = 
        phase.includes('Green') ? 'border-green-500' :
        phase.includes('Yellow') ? 'border-yellow-400' :
        'border-red-500';

    return (
        <div className="bg-gray-900/50 border border-gray-700 rounded-lg p-3 flex flex-col gap-3 h-full shadow-lg">
            <h2 className="text-xl font-bold text-center text-cyan-300 text-glow-cyan">System Control</h2>
            
            <AIToggle isAiEnabled={isAiEnabled} setIsAiEnabled={setIsAiEnabled} isLoading={isLoading} />
            
            <div className="grid grid-cols-2 gap-2">
                <InfoCard icon={<TrafficLightIcon />} title="Current Phase" value={phase} colorClass={phaseColor} />
                <InfoCard icon={<TimerIcon />} title="Time Remaining" value={`${timer}s`} colorClass="border-gray-500" />
                <InfoCard icon={<CarIcon />} title="Total Vehicles" value={totalVehicles} colorClass="border-purple-500" />
                <InfoCard icon={<UsersIcon />} title="Pedestrians" value={sensorData.pedestrians} colorClass="border-blue-500" />
            </div>

            <div className="flex-grow flex flex-col bg-gray-800 rounded-lg p-3 min-h-[200px]">
                <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
                    <BotMessageSquareIcon className="w-5 h-5 text-cyan-400"/>
                    AI Decision Log
                    {isLoading && <div className="w-3 h-3 bg-cyan-400 rounded-full animate-ping"></div>}
                </h3>
                <div className="flex-grow bg-black/50 rounded p-2 overflow-y-auto flex flex-col-reverse text-sm space-y-2 space-y-reverse">
                    {aiLog.map((log, index) => (
                        <p key={index} className="text-gray-300 text-xs border-b border-gray-700 pb-1">{log}</p>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ControlPanel;