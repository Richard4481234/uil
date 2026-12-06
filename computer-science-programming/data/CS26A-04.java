import java.io.File;
import java.io.IOException;
import java.util.Scanner;

public class Dillen {
    public static void main(String[] args) throws IOException {
        Scanner in = new Scanner(new File("dillen.dat"));

        // Number of incidents
        int n = in.nextInt();

        for (int i = 0; i < n; i++) {
            int L = in.nextInt();       // speed limit
            int S = in.nextInt();       // Dillen's speed
            String szStr = in.next();   // school zone Y/N
            String wzStr = in.next();   // work zone Y/N
            String wpStr = in.next();   // workers present Y/N

            char SZ = szStr.charAt(0);
            char WZ = wzStr.charAt(0);
            char WP = wpStr.charAt(0);

            // If work zone is N, workers present must be treated as N
            if (WZ == 'N') {
                WP = 'N';
            }

            // Case 1: Not speeding
            if (S <= L) {
                System.out.println("No ticket");
                continue;
            }

            int O = S - L; // mph over the limit

            // 1. Base fine based on O
            int baseFine;
            if (O >= 1 && O <= 9) {
                baseFine = 60;
            } else if (O >= 10 && O <= 19) {
                baseFine = 120;
            } else if (O >= 20 && O <= 29) {
                baseFine = 240;
            } else { // O >= 30
                baseFine = 500;
            }

            // 2. Super speeder surcharge
            int currentFine = baseFine;
            if (S >= 100) {
                currentFine += 200;
            }

            // 3. Zone multiplier
            int zoneMultiplier = 1;

            if (SZ == 'Y') {
                zoneMultiplier *= 2;
            }

            if (WZ == 'Y') {
                if (WP == 'Y') {
                    zoneMultiplier *= 3;
                } else { // WP == 'N'
                    zoneMultiplier *= 2;
                }
            }

            int finalFine = currentFine * zoneMultiplier;

            // 4. Reckless driving penalty
            if (finalFine > 1000) {
                finalFine += 150;
            }

            // 5. Demerit points
            int points;

            if (O >= 1 && O <= 9) {
                points = 1;
            } else if (O >= 10 && O <= 19) {
                points = 2;
            } else if (O >= 20 && O <= 29) {
                points = 3;
            } else { // O >= 30
                points = 4;
            }

            if (SZ == 'Y') {
                points += 1;
            }

            if (WZ == 'Y' && WP == 'Y') {
                points += 1;
            }

            // 6. License suspension or fine output
            if (points >= 6) {
                System.out.println("License suspended");
            } else {
                System.out.println("$" + finalFine);
            }
        }

        in.close();
    }
}
