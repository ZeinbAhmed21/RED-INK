// React 18.3.1, the production build, vendored so the build needs no host module and
// the page needs no network at play time.
// @ts-ignore the vendored file has no types
import * as UMD from './react.production.min.js';

const React: any = (UMD as any).default || UMD;

export const createContext = React.createContext;
export const useContext = React.useContext;
export const useCallback = React.useCallback;
export const useEffect = React.useEffect;
export const useMemo = React.useMemo;
export const useRef = React.useRef;
export const useState = React.useState;
export const Children = React.Children;
export default React;

