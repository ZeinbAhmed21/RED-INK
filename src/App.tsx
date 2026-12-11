import React from './vendor/react';
import { Route, Routes } from './ui/router';
import { CaseGate } from './ui/screens';
import { GameProvider, scaleFor, useGame } from './ui/state';
import { Accuse, Briefing, Cases, Closed, Journal, People, RoomScreen, Settings, Talk, Title } from './ui/screens';

function Screens() {
    const { save } = useGame();
    return (
        <div className="ri-root" style={{ ['--ri-scale' as string]: scaleFor(save.text) } as React.CSSProperties}>
            <Routes>
                <Route path="/" element={<Title />} />
                <Route path="/cases" element={<Cases />} />
                <Route path="/case/:n" element={<CaseGate><Briefing /></CaseGate>} />
                <Route path="/case/:n/room" element={<CaseGate><RoomScreen /></CaseGate>} />
                <Route path="/case/:n/people" element={<CaseGate><People /></CaseGate>} />
                <Route path="/case/:n/talk" element={<CaseGate><Talk /></CaseGate>} />
                <Route path="/case/:n/journal" element={<CaseGate><Journal /></CaseGate>} />
                <Route path="/case/:n/accuse" element={<CaseGate><Accuse /></CaseGate>} />
                <Route path="/case/:n/closed" element={<CaseGate><Closed /></CaseGate>} />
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
