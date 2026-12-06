/*
 * UIL Computer Science 2025
 * State Packet Solution
 */

import java.io.File;
import java.util.*;

public class Marshall {
    public static void main(String[] args) throws Throwable {
        new Marshall().run();
    }

    public void run() throws Throwable {
        Scanner in = new Scanner(new File("marshall.dat"));
        int T = in.nextInt();

        while (T-- > 0) {
            int S = in.nextInt();
            int V = in.nextInt();
            int L = in.nextInt();
            int[] volumes = new int[S];
            for (int i = 0; i < S; i++) {
                volumes[i] = in.nextInt();
            }

            System.out.println(findMaxSegment(volumes, V, L));
        }

        in.close();
    }

    public static int findMaxSegment(int[] arr, int maxVol, int minLen) {
        int low = minLen, high = arr.length;
        int result = -1;

        while (low <= high) {
            int mid = (low + high) / 2;
            if (isValid(arr, maxVol, mid)) {
                result = mid;
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return result;
    }

    private static boolean isValid(int[] arr, int maxVol, int len) {
        int n = arr.length;
        for (int i = 0; i <= n - len; i++) {
            boolean valid = true;
            for (int j = 0; j < len; j++) {
                if (arr[i + j] > maxVol) {
                    valid = false;
                    break;
                }
            }
            if (valid) return true;
        }
        return false;
    }
}
