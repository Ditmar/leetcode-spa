import type { SupportedLanguage } from './shared';

export const STARTER_CODE: Record<SupportedLanguage, string> = {
  javascript: `function solution(input) {
  // Write your code here
}
`,
  python: `def solution(input):
    # Write your code here
    pass
`,
  java: `class Solution {
    public static Object solution(Object input) {
        // Write your code here
        return null;
    }
}
`,
  cpp: `#include <bits/stdc++.h>
using namespace std;

int solution() {
    // Write your code here
    return 0;
}
`,
};
