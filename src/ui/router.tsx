// A hash router. No history API, so the game works when it is opened from a file too.

import React, { useEffect, useState } from '../vendor/react';

export function usePath(): string {
    const read = () => window.location.hash.replace(/^#/, '') || '/';
    const [path, setPath] = useState(read);
    useEffect(() => {
        const onHash = () => setPath(read());
        window.addEventListener('hashchange', onHash);
        return () => window.removeEventListener('hashchange', onHash);
    }, []);
    return path;
}

export function navigate(to: string): void {
    if ((window.location.hash.replace(/^#/, '') || '/') === to) return;
    window.location.hash = to;
}

type RouteProps = { path: string; element: React.ReactNode };

export function Route(props: RouteProps) {
    return <>{props.element}</>;
}

export function Routes({ children }: { children: React.ReactNode }) {
    const path = usePath();
    const list = React.Children.toArray(children) as React.ReactElement<RouteProps>[];
    const exact = list.filter((c) => c.props.path === path)[0];
    const fallback = list.filter((c) => c.props.path === '*')[0];
    return <>{exact ? exact.props.element : fallback ? fallback.props.element : null}</>;
}

type LinkProps = {
    to: string;
    className?: string;
    onClick?: (e: React.MouseEvent) => void;
    children?: React.ReactNode;
    [key: string]: unknown;
};

export function Link({ to, className, onClick, children, ...rest }: LinkProps) {
    return (
        <a
            href={'#' + to}
            className={className}
            onClick={(e) => {
                e.preventDefault();
                if (onClick) onClick(e);
                navigate(to);
            }}
            {...rest}
        >
            {children}
        </a>
    );
}

