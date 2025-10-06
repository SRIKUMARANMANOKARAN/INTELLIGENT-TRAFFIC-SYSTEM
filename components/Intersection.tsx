
import React, { useState, useEffect } from 'react';
import { TrafficState, SignalPhase } from '../types';
import { CarIcon, PedestrianIcon } from './Icons';

interface TrafficLightProps {
  status: 'red' | 'yellow' | 'green' | 'off';
  orientation: 'vertical' | 'horizontal';
}

const TrafficLight: React.FC<TrafficLightProps> = ({ status, orientation }) => (
  <div className={`flex ${orientation === 'vertical' ? 'flex-col' : 'flex-row'} bg-gray-800 p-1 rounded-md gap-1`}>
    <div className={`w-4 h-4 rounded-full transition-all duration-300 ${status === 'red' ? 'bg-red-500 glow-red' : 'bg-red-900'}`}></div>
    <div className={`w-4 h-4 rounded-full transition-all duration-300 ${status === 'yellow' ? 'bg-yellow-400 glow-yellow' : 'bg-yellow-900'}`}></div>
    <div className={`w-4 h-4 rounded-full transition-all duration-300 ${status === 'green' ? 'bg-green-500 glow-green' : 'bg-green-900'}`}></div>
  </div>
);

const SignalTimer: React.FC<{ time: number }> = ({ time }) => (
    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 bg-black/70 text-white text-sm font-mono font-bold rounded-md px-1.5 py-0.5 border border-gray-500 tabular-nums z-30">
        {time.toString().padStart(2, '0')}
    </div>
);

const ZebraCrossing: React.FC<{ position: string; orientation: 'vertical' | 'horizontal' }> = ({ position, orientation }) => {
    const stripes = Array.from({ length: 7 });
    const isVertical = orientation === 'vertical';
    return (
        <div className={`absolute ${position} ${isVertical ? 'w-[6%] h-1/3' : 'w-1/3 h-[6%]'} z-0 flex ${isVertical ? 'flex-col' : 'flex-row'} justify-between`}>
            {stripes.map((_, i) => (
                <div key={i} className={`bg-white ${i % 2 === 0 ? 'opacity-70' : 'opacity-0'}`} style={{ flexGrow: 1 }}></div>
            ))}
        </div>
    )
};

const Vehicle: React.FC<{
  count: number;
  direction: 'north' | 'south' | 'east' | 'west';
  isMoving: boolean;
}> = ({ count, direction, isMoving }) => {
  const cars = Array.from({ length: Math.min(count, 8) });

  const getCarRotation = () => {
    switch (direction) {
      case 'north': return 'rotate-180';
      case 'south': return '';
      case 'west': return 'rotate-90';
      case 'east': return '-rotate-90';
      default: return '';
    }
  };

  const getAnimationClass = () => {
    if (!isMoving) return '';
    switch (direction) {
      case 'north': return 'animate-drive-south';
      case 'south': return 'animate-drive-north';
      case 'west': return 'animate-drive-east';
      case 'east': return 'animate-drive-west';
      default: return '';
    }
  };

  const getCarPosition = (index: number): React.CSSProperties => {
    const offset = `${index * 3.5}rem`;
    switch (direction) {
      // Position cars waiting before the intersection line
      case 'north':
        return { top: `calc(33.33% - 2.5rem - ${offset})`, left: '42%', transform: 'translateX(-50%)' };
      case 'south':
        return { top: `calc(66.67% + 0.5rem + ${offset})`, left: '58%', transform: 'translateX(-50%)' };
      case 'west':
        return { left: `calc(33.33% - 2.5rem - ${offset})`, top: '58%', transform: 'translateY(-50%)' };
      case 'east':
        return { left: `calc(66.67% + 0.5rem + ${offset})`, top: '42%', transform: 'translateY(-50%)' };
    }
  };

  if (count === 0) return null;

  return (
    <>
      {cars.map((_, i) => (
        <div
          key={`${direction}-${i}`}
          className="absolute"
          style={getCarPosition(i)}
        >
          <div
            className={isMoving ? getAnimationClass() : 'opacity-100'}
            style={{ animationDelay: `${i * 0.4}s` }}
          >
            <CarIcon className={`w-6 h-6 text-gray-300 ${getCarRotation()}`} />
          </div>
        </div>
      ))}
    </>
  );
};

const PedestrianCrossing: React.FC<{count: number, isCrossing: boolean}> = ({count, isCrossing}) => {
    const [shouldAnimate, setShouldAnimate] = useState(false);

    useEffect(() => {
        let timerId: number;
        if (isCrossing) {
            // Delay before pedestrians start crossing to simulate reaction time
            timerId = window.setTimeout(() => {
                setShouldAnimate(true);
            }, 1500); // 1.5 second delay
        } else {
            setShouldAnimate(false);
        }

        return () => clearTimeout(timerId);
    }, [isCrossing]);
    
    // Render pedestrians if isCrossing is true, even before animation starts.
    // This allows them to be visible while "waiting" for the delay to finish.
    if (count === 0 || !isCrossing) return null;

    const pedestrians = Array.from({length: Math.min(count, 5)});

    return (
        <>
            {/* Top-right corner, crossing west */}
            <div className="absolute top-[37%] right-[calc(33.33%+1rem)] h-[8%] w-1/3 z-20">
                {pedestrians.map((_, i) => (
                    <PedestrianIcon 
                        key={i} 
                        // Conditionally apply animation class to start the movement after the delay
                        className={`w-5 h-5 text-blue-300 absolute ${shouldAnimate ? 'animate-walk-west' : ''}`}
                        style={{
                            animationDelay: `${i * 0.8}s`, 
                            top: `${i%2 === 0 ? 0 : '50%'}`,
                            // Place them at the start of the crosswalk before animation begins
                            right: shouldAnimate ? undefined : '-5%'
                        }}
                    />
                ))}
            </div>
             {/* Bottom-left corner, crossing east */}
             <div className="absolute bottom-[37%] left-[calc(33.33%+1rem)] h-[8%] w-1/3 z-20">
                {pedestrians.map((_, i) => (
                    <PedestrianIcon 
                        key={i+5} // unique key
                        className={`w-5 h-5 text-blue-300 absolute ${shouldAnimate ? 'animate-walk-east' : ''}`}
                        style={{
                            animationDelay: `${(i+1) * 0.8}s`, 
                            top: `${i%2 !== 0 ? 0 : '50%'}`,
                            // Place them at the start of the crosswalk before animation begins
                            left: shouldAnimate ? undefined : '-5%'
                        }}
                    />
                ))}
            </div>
        </>
    )
}


const Intersection: React.FC<{ trafficState: TrafficState }> = ({ trafficState }) => {
  const { phase, sensorData, timer } = trafficState;

  const getLightStatus = (lightFor: 'NS' | 'EW') => {
    if (lightFor === 'NS') {
      if (phase === SignalPhase.NS_GREEN) return 'green';
      if (phase === SignalPhase.NS_YELLOW) return 'yellow';
      return 'red';
    } else { // EW
      if (phase === SignalPhase.EW_GREEN) return 'green';
      if (phase === SignalPhase.EW_YELLOW) return 'yellow';
      return 'red';
    }
  };
  
  const nsStatus = getLightStatus('NS');
  const ewStatus = getLightStatus('EW');
  // Pedestrians should only cross when all vehicle lights are red and there are people waiting.
  const isPedestrianCrossing = phase === SignalPhase.ALL_RED && sensorData.pedestrians > 0;
  
  const nsShowTimer = nsStatus === 'green' || nsStatus === 'yellow';
  const ewShowTimer = ewStatus === 'green' || ewStatus === 'yellow';

  const isNsMoving = phase === SignalPhase.NS_GREEN || phase === SignalPhase.NS_YELLOW;
  const isEwMoving = phase === SignalPhase.EW_GREEN || phase === SignalPhase.EW_YELLOW;

  return (
    <div className="w-full h-full aspect-square bg-gray-800/50 rounded-lg p-4 relative flex justify-center items-center border border-cyan-500/20 shadow-lg shadow-cyan-500/10 overflow-hidden">
      {/* Roads */}
      <div className="bg-gray-700 w-full h-1/3 absolute z-0"></div>
      <div className="bg-gray-700 h-full w-1/3 absolute z-0"></div>

      {/* Zebra Crossings */}
      <ZebraCrossing orientation="horizontal" position="top-[calc(33.33%-6%)]" />
      <ZebraCrossing orientation="horizontal" position="bottom-[calc(33.33%-6%)]" />
      <ZebraCrossing orientation="vertical" position="left-[calc(33.33%-6%)]" />
      <ZebraCrossing orientation="vertical" position="right-[calc(33.33%-6%)]" />
      
      {/* Centerpiece */}
      <div className="bg-gray-600 h-1/3 w-1/3 z-10 relative border-2 border-gray-500">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-cyan-300 text-glow-cyan font-bold text-lg">
           ITS
        </div>
      </div>

      {/* Traffic Lights & Timers */}
      <div className="absolute top-[30%] -translate-y-1/2 left-1/2 -translate-x-[150%] z-20 relative">
        {nsShowTimer && <SignalTimer time={timer} />}
        <TrafficLight status={nsStatus} orientation="vertical" />
      </div>
      <div className="absolute bottom-[30%] translate-y-1/2 left-1/2 translate-x-[50%] z-20 relative">
        {nsShowTimer && <SignalTimer time={timer} />}
        <TrafficLight status={nsStatus} orientation="vertical" />
      </div>
      <div className="absolute left-[30%] -translate-x-1/2 top-1/2 translate-y-[50%] z-20 relative">
        {ewShowTimer && <SignalTimer time={timer} />}
        <TrafficLight status={ewStatus} orientation="horizontal" />
      </div>
      <div className="absolute right-[30%] translate-x-1/2 top-1/2 -translate-y-[150%] z-20 relative">
        {ewShowTimer && <SignalTimer time={timer} />}
        <TrafficLight status={ewStatus} orientation="horizontal" />
      </div>
      
      {/* Vehicle Animations */}
      <Vehicle count={sensorData.north} direction="north" isMoving={isNsMoving} />
      <Vehicle count={sensorData.south} direction="south" isMoving={isNsMoving} />
      <Vehicle count={sensorData.west} direction="west" isMoving={isEwMoving} />
      <Vehicle count={sensorData.east} direction="east" isMoving={isEwMoving} />
      
      {/* Sensor Data Display (the static text) */}
      <div className="absolute top-2 left-1/2 -translate-x-1/2 text-xs bg-black bg-opacity-50 px-2 py-1 rounded z-20">N: {sensorData.north}</div>
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-xs bg-black bg-opacity-50 px-2 py-1 rounded z-20">S: {sensorData.south}</div>
      <div className="absolute left-2 top-1/2 -translate-y-1/2 text-xs bg-black bg-opacity-50 px-2 py-1 rounded z-20">W: {sensorData.west}</div>
      <div className="absolute right-2 top-1/2 -translate-y-1/2 text-xs bg-black bg-opacity-50 px-2 py-1 rounded z-20">E: {sensorData.east}</div>


      {/* Pedestrian Data and Animations */}
      <div className="absolute top-4 right-4 flex flex-col items-center z-20">
          {/* Show counter only when pedestrians are waiting AND not crossing */}
          {sensorData.pedestrians > 0 && !isPedestrianCrossing && (
              <>
                  <PedestrianIcon className="w-5 h-5 text-blue-300" />
                  <span className="text-xs bg-black bg-opacity-50 px-2 py-1 rounded">{sensorData.pedestrians} waiting</span>
              </>
          )}
      </div>
      <PedestrianCrossing count={sensorData.pedestrians} isCrossing={isPedestrianCrossing} />
    </div>
  );
};

export default Intersection;
