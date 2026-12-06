import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.FileReader;
import java.io.IOException;
import java.io.OutputStreamWriter;
import java.io.PrintWriter;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.StringTokenizer;

public class Golga {
    public static void main(String[] args) throws IOException {
        new Golga().run();
    }

    private void run() throws IOException {
        BufferedReader file = new BufferedReader(new FileReader("golga.dat"));
        PrintWriter out = new PrintWriter(new BufferedWriter(new OutputStreamWriter(System.out)));

        solve(file, out);

        file.close();
        out.close();
    }

    public void solve(BufferedReader file, PrintWriter out) throws IOException {
        int m = Integer.parseInt(file.readLine());
        while (m-- > 0) {
            int n = Integer.parseInt(file.readLine());
            HashMap<Integer, ArrayList<Integer>> gearsBySize = new HashMap<Integer, ArrayList<Integer>>();

            for (int i = 0; i < n; i++) {
                StringTokenizer st = new StringTokenizer(file.readLine());
                int size = Integer.parseInt(st.nextToken());
                int teeth = Integer.parseInt(st.nextToken());

                ArrayList<Integer> group = gearsBySize.get(size);
                if (group == null) {
                    group = new ArrayList<Integer>();
                    gearsBySize.put(size, group);
                }
                group.add(teeth);
            }

            // Log(1) = 0
            double maxRatio = 0;

            // For each group of gears with the same tooth size
            for (ArrayList<Integer> group : gearsBySize.values()) {
                int count = group.size();
                if (count < 2) {
                    continue;
                }

                // Sort the teeth in this group
                Collections.sort(group);

                // Calculate optimal ratio: pair largest with smallest
                for (int i = 0; i < count >> 1; i++) {
                    maxRatio += Math.log(group.get(count - 1 - i)) - Math.log(group.get(i));
                }
            }
            out.printf("%.8f\n", maxRatio);
        }
    }
}
