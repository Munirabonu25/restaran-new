import { IRefConfig } from "./config";

const modules = import.meta.glob('./modules/*.js', { eager: true });
const configs = Object.values(modules).map((module) => module.default);
export const references = configs
