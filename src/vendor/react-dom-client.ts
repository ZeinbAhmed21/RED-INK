// ReactDOM 18.3.1, the production build, vendored. createRoot lives on it.
// @ts-ignore the vendored file has no types
import * as UMD from './react-dom.production.min.js';

const ReactDOM: any = (UMD as any).default || UMD;

export const createRoot = ReactDOM.createRoot;
export default ReactDOM;

