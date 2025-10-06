
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { SignalPhase, SensorData, AIResponse, TrafficState } from './types';
import { getOptimalTimings } from './services/geminiService';
import Intersection from './components/Intersection';
import ControlPanel from './components/ControlPanel';
import { Header } from './components/Header';
import { Footer } from './components/Footer';

const FIXED_TIMINGS: Record<SignalPhase, number> = {
  [SignalPhase.NS_GREEN]: 10,
  [SignalPhase.NS_YELLOW]: 10,
  [SignalPhase.EW_GREEN]: 10,
  [SignalPhase.EW_YELLOW]: 10,
  [SignalPhase.ALL_RED]: 20, // Default for pedestrian crossing
};

const App: React.FC = () => {
  const [trafficState, setTrafficState] = useState<TrafficState>({
    phase: SignalPhase.NS_GREEN,
    timer: FIXED_TIMINGS[SignalPhase.NS_GREEN],
    sensorData: { north: 0, south: 0, east: 0, west: 0, pedestrians: 0 },
    lastDirection: 'NS',
  });
  const [isAiEnabled, setIsAiEnabled] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [aiLog, setAiLog] = useState<string[]>(['System initialized. AI mode active.']);

  const addLog = useCallback((message: string) => {
    setAiLog(prev => [`[${new Date().toLocaleTimeString()}] ${message}`, ...prev.slice(0, 10)]);
  }, []);

  const determineNextFixedPhase = (prevState: TrafficState): Partial<TrafficState> => {
      switch (prevState.phase) {
          case SignalPhase.NS_GREEN:
              return { phase: SignalPhase.NS_YELLOW, timer: FIXED_TIMINGS[SignalPhase.NS_YELLOW] };
          case SignalPhase.NS_YELLOW:
              return { 
                  phase: SignalPhase.ALL_RED, 
                  timer: prevState.sensorData.pedestrians > 0 ? FIXED_TIMINGS[SignalPhase.ALL_RED] : 3,
                  lastDirection: 'NS' 
              };
          case SignalPhase.EW_GREEN:
              return { phase: SignalPhase.EW_YELLOW, timer: FIXED_TIMINGS[SignalPhase.EW_YELLOW] };
          case SignalPhase.EW_YELLOW:
              return { 
                  phase: SignalPhase.ALL_RED, 
                  timer: prevState.sensorData.pedestrians > 0 ? FIXED_TIMINGS[SignalPhase.ALL_RED] : 3,
                  lastDirection: 'EW'
              };
          case SignalPhase.ALL_RED:
              const nextGreenPhase = prevState.lastDirection === 'NS' ? SignalPhase.EW_GREEN : SignalPhase.NS_GREEN;
              return { phase: nextGreenPhase, timer: FIXED_TIMINGS[nextGreenPhase] };
          default:
              return { phase: SignalPhase.NS_GREEN, timer: FIXED_TIMINGS[SignalPhase.NS_GREEN], lastDirection: 'NS' };
      }
  }

  const manageTraffic = useCallback(async () => {
    const nextPhaseData = await getOptimalTimings(trafficState.sensorData, trafficState.phase);
    const justFinishedPedestrianCrossing = trafficState.phase === SignalPhase.ALL_RED && trafficState.sensorData.pedestrians > 0;

    if (nextPhaseData && nextPhaseData.nextPhase && nextPhaseData.duration) {
      setTrafficState(prev => ({
        ...prev,
        phase: nextPhaseData.nextPhase,
        timer: nextPhaseData.duration,
        sensorData: justFinishedPedestrianCrossing
          ? { ...prev.sensorData, pedestrians: 0 }
          : prev.sensorData,
      }));
      addLog(`AI Decision: ${nextPhaseData.reason}`);
    } else {
      addLog('AI failed to respond. Reverting to fixed cycle.');
       setTrafficState(prev => {
         const { phase: nextPhase, timer: nextTimer, lastDirection: nextLastDirection } = determineNextFixedPhase(prev);
         const newState = { 
             ...prev, 
             phase: nextPhase!, 
             timer: nextTimer!,
             sensorData: justFinishedPedestrianCrossing
              ? { ...prev.sensorData, pedestrians: 0 }
              : prev.sensorData,
          };
         if (nextLastDirection) {
            newState.lastDirection = nextLastDirection;
         }
         return newState;
       });
    }
  }, [trafficState, addLog]);

  // Simulation Timer
  useEffect(() => {
    const timerId = setInterval(() => {
      setTrafficState(prev => {
        if (prev.timer > 1) {
          return { ...prev, timer: prev.timer - 1 };
        }
        
        // Timer reached 0, need to change phase
        if (isAiEnabled) {
          // AI logic is handled by a separate useEffect.
          // manageTraffic will handle clearing pedestrians after the AI decision.
          return { ...prev, timer: 0 }; 
        } else {
          // Fixed mode logic
          const { phase: nextPhase, timer: nextTimer, lastDirection: nextLastDirection } = determineNextFixedPhase(prev);
          
          if (prev.phase !== nextPhase) {
            addLog(`Fixed Cycle: Switching to ${nextPhase}`);
          }
          
          const shouldClearPedestrians = prev.phase === SignalPhase.ALL_RED && prev.sensorData.pedestrians > 0;

          const newState: TrafficState = { 
              ...prev, 
              phase: nextPhase!, 
              timer: nextTimer!,
              sensorData: shouldClearPedestrians
                ? { ...prev.sensorData, pedestrians: 0 }
                : prev.sensorData,
          };
          if (nextLastDirection) {
              newState.lastDirection = nextLastDirection;
          }
          return newState;
        }
      });
    }, 1000);

    return () => clearInterval(timerId);
  }, [isAiEnabled, addLog]);
  
  // AI decision trigger
  useEffect(() => {
    if (isAiEnabled && trafficState.timer === 0 && !isLoading) {
      setIsLoading(true);
      manageTraffic().finally(() => setIsLoading(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAiEnabled, trafficState.timer, manageTraffic]);


  // Sensor Data Simulation
  useEffect(() => {
    const sensorInterval = setInterval(() => {
      setTrafficState(prev => {
        const isCrossingActive = prev.phase === SignalPhase.ALL_RED && prev.sensorData.pedestrians > 0;
        
        let newPedestrianCount = prev.sensorData.pedestrians;
        if (!isCrossingActive) {
          // Accumulate new pedestrians only when none are crossing to form a waiting group
          const newPeds = Math.random() > 0.7 ? Math.floor(Math.random() * 5) + 1 : 0;
          newPedestrianCount = Math.min(prev.sensorData.pedestrians + newPeds, 15);
        }

        return {
          ...prev,
          sensorData: {
            north: Math.floor(Math.random() * 20),
            south: Math.floor(Math.random() * 20),
            east: Math.floor(Math.random() * 15),
            west: Math.floor(Math.random() * 15),
            pedestrians: newPedestrianCount,
          },
        };
      });
    }, 3000); // Update sensor data every 3 seconds

    return () => clearInterval(sensorInterval);
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 font-mono flex flex-col p-2 sm:p-4">
      <Header />
      <main className="flex-grow flex flex-col lg:flex-row gap-4 mt-4">
        <div className="lg:w-3/5 xl:w-2/3">
          <Intersection trafficState={trafficState} />
        </div>
        <div className="lg:w-2/5 xl:w-1/3">
          <ControlPanel
            trafficState={trafficState}
            isAiEnabled={isAiEnabled}
            setIsAiEnabled={setIsAiEnabled}
            isLoading={isLoading}
            aiLog={aiLog}
          />
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default App;
