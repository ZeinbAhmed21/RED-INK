// A hash router. No history API, so the game works when it is opened from a file too.

import React, { useEffect, useState } from '../vendor/react';

// The path the app is showing right now, kept outside React so the hashchange listener can
// read it without closing over a stale state value.
let currentPath = typeof window !== 'undefined' ? window.location.hash.replace(/^#/, '') || '/' : '/';

export function usePath(): string {
    const read = () => window.location.hash.replace(/^#/, '') || '/';
    const [path, setPath] = useState(read);
    useEffect(() => {
        const onHash = () => {
            const next = read();
            currentPath = next;
            setPath(next);
        };
        window.addEventListener('hashchange', onHash);
        return () => window.removeEventListener('hashchange', onHash);
    }, []);
    return path;
}

export function navigate(to: string): void {
    const now = window.location.hash.replace(/^#/, '') || '/';
    if (now === to) return;
    // Set before the hash changes, so a screen that mounts first still reads the new path.
    currentPath = to;
    window.location.hash = to;
}

type RouteProps = { path: string; element: React.ReactNode };

export function Route(props: RouteProps) {
    return <>{props.element}</>;
}

/** A path against a pattern, the way a route reads it: `:name` in the pattern takes whatever
 *  stands in that place. Returns the values it took, or null when the path is not this one. */
export function matchPath(pattern: string, path: string): Record<string, string> | null {
    if (pattern === path) return {};
    const want = pattern.split('/');
    const got = path.split('/');
    if (want.length !== got.length) return null;
    const params: Record<string, string> = {};
    for (let i = 0; i < want.length; i++) {
        const w = want[i];
        const g = got[i];
        if (w.charAt(0) === ':') {
            if (!g) return null;
            params[w.slice(1)] = g;
        } else if (w !== g) {
            return null;
        }
    }
    return params;
}

export function Routes({ children }: { children: React.ReactNode }) {
    const path = usePath();
    const list = React.Children.toArray(children) as React.ReactElement<RouteProps>[];
    // an exact path wins over one with a value in it, so a fixed route is never swallowed
    const exact = list.filter((c) => c.props.path === path)[0];
    const loose = exact ? undefined : list.filter((c) => matchPath(c.props.path, path))[0];
    const fallback = list.filter((c) => c.props.path === '*')[0];
    const hit = exact || loose;
    return <>{hit ? hit.props.element : fallback ? fallback.props.element : null}</>;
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
