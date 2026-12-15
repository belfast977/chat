"use client";

import { useSyncExternalStore } from "react";
import type { Message } from "@/lib/chat-data";

export type Profile = {
  name: string;
  color: string;
  handle?: string;
  avatar?: string;
};

export type ChatSnapshot = {
  messagesByRoom: Record<string, Message[]>;
  unread: Record<string, number>;
};

const PROFILE_KEY = "yapping-profile-v1";
const CHAT_KEY = "yapping-chat-v1";

const profileListeners = new Set<() => void>();
const chatListeners = new Set<() => void>();

let profileCache: Profile | null | undefined;
let chatCache: ChatSnapshot | null | undefined;

function readProfile(): Profile | null {
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Profile;
    if (typeof parsed?.name !== "string" || typeof parsed?.color !== "string") {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function readChat(): ChatSnapshot | null {
  try {
    const raw = window.localStorage.getItem(CHAT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ChatSnapshot;
    if (!parsed?.messagesByRoom || !parsed?.unread) return null;
    return parsed;
  } catch {
    return null;
  }
}

function subscribeProfile(listener: () => void) {
  profileListeners.add(listener);
  return () => {
    profileListeners.delete(listener);
  };
}

function subscribeChat(listener: () => void) {
  chatListeners.add(listener);
  return () => {
    chatListeners.delete(listener);
  };
}

function getProfileSnapshot(): Profile | null {
  if (profileCache === undefined) profileCache = readProfile();
  return profileCache;
}

function getChatSnapshot(): ChatSnapshot | null {
  if (chatCache === undefined) chatCache = readChat();
  return chatCache;
}

function getServerSnapshot(): undefined {
  return undefined;
}

export function useProfile(): Profile | null | undefined {
  return useSyncExternalStore(subscribeProfile, getProfileSnapshot, getServerSnapshot);
}

export function useChat(): ChatSnapshot | null | undefined {
  return useSyncExternalStore(subscribeChat, getChatSnapshot, getServerSnapshot);
}

export function saveProfile(profile: Profile) {
  profileCache = profile;
  try {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {}
  profileListeners.forEach((listener) => listener());
}

export function saveChat(snapshot: ChatSnapshot) {
  chatCache = snapshot;
  try {
    window.localStorage.setItem(CHAT_KEY, JSON.stringify(snapshot));
  } catch {}
  chatListeners.forEach((listener) => listener());
}
