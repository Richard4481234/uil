//Dasha - 2019 UIL A Packet - Solution
import java.io.*;
import java.util.*;

public class Dasha {
    public static void solveCase(Scanner scan) throws IOException {
        int a = scan.nextInt();
        int b = scan.nextInt();
        int m = scan.nextInt();
        int x = scan.nextInt();

        boolean[] seen = new boolean[m];
        a %= m;
        b %= m;

        int count = 0;
        while (!seen[x]) {
            ++count;
            seen[x] = true;
            x = (int) ((1L * a * x % m + b) % m);
        }

        System.out.printf("%d / %d%n", count, m);
    }

    public static void main(String[] args) throws IOException {
        Scanner scan = new Scanner(new File("dasha.dat"));
        int T = scan.nextInt();
        while (T-- > 0) {
            solveCase(scan);
        }
    }
}
