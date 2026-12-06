//Hojin - 2019 UIL A Packet - Solution
import java.io.*;
import java.util.*;

public class Hojin{
    public static long gcd(long a, long b) {
        return (b == 0) ? a : gcd(b, a % b);
    }

    public static void main(String[] args) throws IOException {
        Scanner scan = new Scanner(new File("hojin.dat"));
        int T = scan.nextInt();

        for (int case_num = 1; case_num <= T; case_num++) {
            long a = scan.nextLong();
            long b = scan.nextLong();

            System.out.printf("Case #%d: %d%n", case_num, gcd(a, b));
        }
    }
}
