import "server-only";
import { localMode } from "../config";
import { localRepo } from "./local";
import type { Repo } from "./repo";
import { supabaseRepo } from "./supabase";

export const repo: Repo = localMode ? localRepo : supabaseRepo;
