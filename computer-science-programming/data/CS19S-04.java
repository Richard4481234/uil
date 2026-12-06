//UIL State 2019 - Sample Solution
import java.io.*;
import java.util.*;

public class Guangli {
    public static void main(String[] args) throws Exception {
        Scanner scan = new Scanner(new File("guangli_s.dat"));
        int T = scan.nextInt();
        for (int caseNum = 1; caseNum <= T; ++caseNum) {
            long u = scan.nextLong();
            long v = scan.nextLong();

            int ans = 0;
            while (u != v) {
                ++ans;
                if (u > v) {
                    u /= 2;
                } else {
                    v /= 2;
                }
            }

            System.out.printf("Case #%d: %d%n", caseNum, ans);
        }
    }
}
