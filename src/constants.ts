/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Shape, Color, RuleSet, OrderRule, FocusRule, FilterRule } from './types';

export const COLORS: Record<Color, string> = {
  cyan: '#22d3ee',
  rose: '#fb7185',
  amber: '#fbbf24',
  emerald: '#34d399',
  violet: '#a78bfa',
  orange: '#fb923c',
};

export const SHAPES: Shape[] = ['circle', 'square', 'triangle', 'star', 'diamond', 'hexagon'];

export const ALL_COLORS: Color[] = Object.keys(COLORS) as Color[];

export const RULES: RuleSet[] = [
  {
    id: 'classic',
    name: 'The Classic',
    description: 'Repeat the sequence exactly as shown.',
    order: OrderRule.Normal,
    focus: FocusRule.All,
    filter: FilterRule.None,
  },
  {
    id: 'mirror',
    name: 'Mirror World',
    description: 'Repeat the sequence in REVERSE order.',
    order: OrderRule.Reverse,
    focus: FocusRule.All,
    filter: FilterRule.None,
  },
  {
    id: 'shapes',
    name: 'Shape Vision',
    description: 'Only the SHAPES matter. Colors are distractions.',
    order: OrderRule.Normal,
    focus: FocusRule.ShapesOnly,
    filter: FilterRule.None,
  },
  {
    id: 'colors',
    name: 'Color Blind',
    description: 'Only the COLORS matter. Shapes are distractions.',
    order: OrderRule.Normal,
    focus: FocusRule.ColorsOnly,
    filter: FilterRule.None,
  },
  {
    id: 'odd',
    name: 'Odd One Out',
    description: 'Skip every second item (Only 1st, 3rd, 5th...).',
    order: OrderRule.Normal,
    focus: FocusRule.All,
    filter: FilterRule.SkipEven,
  },
  {
    id: 'even',
    name: 'Even Odds',
    description: 'Only remember the items in EVEN positions (2nd, 4th...).',
    order: OrderRule.Normal,
    focus: FocusRule.All,
    filter: FilterRule.SkipOdd,
  },
  {
    id: 'alternate',
    name: 'Alternate Surge',
    description: 'Repeat: First, then Last, then Second, then Second-to-Last...',
    order: OrderRule.Alternate,
    focus: FocusRule.All,
    filter: FilterRule.None,
  },
  {
    id: 'last-two',
    name: 'Short Term Memory',
    description: 'Only repeat the LAST TWO items shown.',
    order: OrderRule.OnlyLastTwo,
    focus: FocusRule.All,
    filter: FilterRule.None,
  },
];

export const FUNNY_MESSAGES = {
  success: [
    'Adapting nicely!',
    'Brain size: Massive.',
    'Too easy for you?',
    'Rule shift incoming...',
    'System stabilized.',
    'Your neural paths are crisp!',
    'Memory: UNLOCKED.',
    'Is this even a challenge?',
    'You are the glitch in the trap.',
  ],
  failure: [
    'Wait, what was the rule?',
    'Memory leaked.',
    'Brain.exe has stopped.',
    'Close, but no cigar.',
    'It changed again, didn\'t it?',
    'Ouch. That neural path was a dead end.',
    'Did you blink?',
    'The trap snapped.',
    'Brain fart detected.',
    'Maybe try focusing?',
  ],
};
