//Dylan - 2019 UIL A Packet - Solution
import java.io.*;
import java.util.*;

public class Dylan {
    public static void main(String[] args) throws IOException {
        Scanner scan = new Scanner(new File("dylan.dat"));
        int T = scan.nextInt();
        while (T-- > 0) {
            long k = scan.nextLong();
            long r = scan.nextLong();
            long c = scan.nextLong();
            r--;
            c--;
            long ans = 2L * r * k 
                     + ((c < k) ? 2 * (k - 1 - c) : 1 + 2 * (c - k));

            System.out.println(ans);
        }
    }
}
