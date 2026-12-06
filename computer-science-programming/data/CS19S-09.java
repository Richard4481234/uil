//UIL State 2019 - Sample Solution
import java.io.*;
import java.util.*;

public class Me {
    public static void main(String[] args) throws Exception {
        Scanner scan = new Scanner(new File("me.dat"));
        int T = scan.nextInt();
        for (int caseNum = 1; caseNum <= T; ++caseNum) {
            int n = scan.nextInt();
            Problem[] problems = new Problem[n];
            for (int i = 0; i < n; i++) {
                problems[i] = new Problem();
                problems[i].name = scan.next();
                for (int j = 0; j < 5; j++) {
                    problems[i].score += scan.nextInt();
                }
            }

            Arrays.sort(problems);

            int INF = (int)1e7;

            // dp[i][j] - cost to sort first i elements where last element starts with j
            int[][] dp = new int[n][26];
            for (int j = 0; j < 26; j++) {
                int dist = j - (problems[0].name.charAt(0) - 'A');
                dp[0][j] = dist * dist;
            }

            for (int i = 1; i < n; i++) {
                for (int j = 0; j < 26; j++) {
                    dp[i][j] = INF;
                    String second = patch(problems[i].name, j);
                    int cost = j - (problems[i].name.charAt(0) - 'A');
                    cost = cost * cost;

                    for (int k = 0; k < 26; k++) {
                        String first = patch(problems[i - 1].name, k);
                        if (first.compareTo(second) < 0) {
                            dp[i][j] = Math.min(dp[i][j], dp[i - 1][k] + cost);
                        }
                    }
                }
            }

            int ans = INF;
            for (int j = 0; j < 26; j++) {
                ans = Math.min(ans, dp[n - 1][j]);
            }
            if (ans == INF) {
                ans = -1;
            }

            System.out.printf("Case #%d: %d%n", caseNum, ans);
        }
    }

    public static String patch(String name, int idx) {
        char first = (char)('A' + idx);

        return "" + first + name.substring(1);
    }

    public static class Problem implements Comparable<Problem> {
        public String name;
        public int score;

        public int compareTo(Problem other) {
            return Integer.compare(score, other.score);
        }
    }
}
