class Solution(object):
    def isAnagram(self, s, t):
        if len(s) != len(t):
            return False
        S = {}
        T = {}
        for ch in s:
            S[ch] = S.get(ch,0) + 1
        for ch in t:
            T[ch] = T.get(ch,0) + 1
        return S == T
