/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Shape = 'circle' | 'square' | 'triangle' | 'star' | 'diamond' | 'hexagon';
export type Color = 'cyan' | 'rose' | 'amber' | 'emerald' | 'violet' | 'orange';

export interface GameItem {
  id: string;
  shape: Shape;
  color: Color;
}

export enum OrderRule {
  Normal = 'NORMAL',
  Reverse = 'REVERSE',
  Alternate = 'ALTERNATE', // First, Last, Second, Second Last...
  OnlyLastTwo = 'ONLY_LAST_TWO',
}

export enum FocusRule {
  All = 'ALL',
  ShapesOnly = 'SHAPES_ONLY',
  ColorsOnly = 'COLORS_ONLY',
}

export enum FilterRule {
  None = 'NONE',
  SkipEven = 'SKIP_EVEN', // Only 1, 3, 5...
  SkipOdd = 'SKIP_ODD',   // Only 2, 4, 6...
  IgnoreColor = 'IGNORE_COLOR', // Specific color to ignore? Maybe too complex for simple enum
}

export interface RuleSet {
  order: OrderRule;
  focus: FocusRule;
  filter: FilterRule;
  description: string;
  name: string;
  id: string;
}

export enum GameStatus {
  Idle = 'IDLE',
  Showing = 'SHOWING',
  UserInput = 'USER_INPUT',
  Success = 'SUCCESS',
  GameOver = 'GAME_OVER',
}

export interface GameState {
  sequence: GameItem[];
  userSequence: string[];
  level: number;
  lives: number;
  score: number;
  status: GameStatus;
  currentRule: RuleSet;
}
