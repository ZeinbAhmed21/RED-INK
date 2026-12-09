import React from './vendor/react';
import { Route, Routes } from './ui/router';
import { GameProvider, scaleFor, useGame } from './ui/state';
import { Accuse, Briefing, Cases, Closed, Journal, People, RoomScreen, Settings, Talk, Title } from './ui/screens';

function Screens() {
    const { save } = useGame();
    return (
        <div className="ri-root" style={{ ['--ri-scale' as string]: scaleFor(save.text) } as React.CSSProperties}>
            <Routes>
                <Route path="/" element={<Title />} />
                <Route path="/cases" element={<Cases />} />
                <Route path="/case/1" element={<Briefing />} />
                <Route path="/case/1/room" element={<RoomScreen />} />
                <Route path="/case/1/people" element={<People />} />
                <Route path="/case/1/talk" element={<Talk />} />
                <Route path="/case/1/journal" element={<Journal />} />
                <Route path="/case/1/accuse" element={<Accuse />} />
                <Route path="/case/1/closed" element={<Closed />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="*" element={<Title />} />
            </Routes>
        </div>
    );
}

export function App() {
    return (
        <GameProvider>
            <Screens />
        </GameProvider>
    );
}

