//UIL State 2019 - Sample Solution
import java.io.*;
import java.util.*;

// The obvious DP solution: given which problems are already solved and how many 
// have solved each problem, what is the max score you can get?
//
// optimizations: don't need to track how many #3 has solved, that's implicit
// from the set size and how many #1 and #2 have solved. Many states are
// unreachable.
//
// Runtime: O(2^n n^3).
public class You {
    public static void main(String[] args) throws Exception {
        Scanner scan = new Scanner(new File("you.dat"));
        int T = scan.nextInt();
        for (int caseNum = 1; caseNum <= T; caseNum++) {
            int n = scan.nextInt();
            int[][] costs = new int[n][3];
            for (int j = 0; j < 3; j++) {
                for (int i = 0; i < n; i++) {
                    costs[i][j] = scan.nextInt();
                }
            }

            System.out.printf("Case #%d: %d%n", caseNum, solve(n, costs));
        }
    }

    public static int solve(int n, int[][] costs) {
        int INF = 987654321;
        int[][][] dp = new int[1 << n][n + 1][n + 1];
        for (int mask = 1; mask < (1 << n); mask++) {
            int tot = Integer.bitCount(mask);
            int[] taken = new int[3];
            for (taken[0] = 0; taken[0] <= tot; taken[0]++) {
                for (taken[1] = 0; taken[0] + taken[1] <= tot; taken[1]++) {
                    taken[2] = tot - taken[0] - taken[1];

                    dp[mask][taken[0]][taken[1]] = INF;
                    for (int i = 0; i < n; i++) {
                        if ((mask & (1 << i)) == 0) {
                            continue;
                        }

                        int oldMask = mask ^ (1 << i);
                        for (int j = 0; j < 3; j++) {
                            if (taken[j] == 0) {
                                continue;
                            }

                            int curCost = taken[j] * costs[i][j];
                            int a = taken[0] - (j == 0 ? 1 : 0);
                            int b = taken[1] - (j == 1 ? 1 : 0);
                            dp[mask][taken[0]][taken[1]] = Math.min(dp[mask][taken[0]][taken[1]],
                                    curCost + dp[oldMask][a][b]);
                        }
                    }
                }
            }
        }

        int ans = INF;
        int full = (1 << n) - 1;
        for (int a = 0; a <= n; a++) {
            for (int b = 0; a + b <= n; b++) {
                ans = Math.min(ans, dp[full][a][b]);
            }
        }

        return ans;
    }
}
