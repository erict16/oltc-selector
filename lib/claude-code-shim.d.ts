// Repo-only stand-in for the 'claude-code' module the Claude Code engine gives
// plugin hooks modules (plugins/oltc-selector/sidebar). The engine checks the
// real types when it loads the plugin; this only lets the repo's tsc pass.
/* eslint-disable @typescript-eslint/no-explicit-any */
declare module "claude-code" {
  type Hook = (...args: any[]) => any;
  type On = (event: string, hook: Hook) => { catch(hook: Hook): unknown };
  export type Register = (on: On, options?: any) => void;
}
