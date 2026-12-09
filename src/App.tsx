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
                <Route path="/case/:n" element={<Briefing />} />
                <Route path="/case/:n/room" element={<RoomScreen />} />
                <Route path="/case/:n/people" element={<People />} />
                <Route path="/case/:n/talk" element={<Talk />} />
                <Route path="/case/:n/journal" element={<Journal />} />
                <Route path="/case/:n/accuse" element={<Accuse />} />
                <Route path="/case/:n/closed" element={<Closed />} />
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
