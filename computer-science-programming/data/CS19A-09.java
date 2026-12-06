//Nina - 2019 UIL A Packet - Solution
import java.io.*;
import java.util.*;

public class Nina {
    public static void main(String[] args) throws IOException {
        int acre = 43560;

        Scanner scan = new Scanner(new File("nina.dat"));
        int T = scan.nextInt();
        for (int case_num = 1; case_num <= T; case_num++) {
            double r = scan.nextDouble();
            double s = 2.0 * Math.sin(36.0 / 360.0 * 2 * Math.PI) * r;
            double area = 5.0 * r * r / 4.0 * Math.sqrt((5 + Math.sqrt(5)) / 2);
            double perim = 5.0 * s;
            if (area > acre) {
                System.out.printf("LOCATION #%d WILL NOT FIT%n", case_num);
            } else {
                System.out.printf("LOCATION #%d %.2f %.2f%n", case_num, area, perim);
            }
        }
    }
}
