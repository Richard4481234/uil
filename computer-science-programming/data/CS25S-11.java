/*
 * UIL Computer Science 2025
 * State Packet Solution
 */

import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.FileReader;
import java.io.IOException;
import java.io.OutputStreamWriter;
import java.io.PrintWriter;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.PriorityQueue;
import java.util.Stack;
import java.util.StringTokenizer;

public class Wang {
    public static void main(String[] args) throws IOException {
        new Wang().run();
    }

    private void run() throws IOException {
        BufferedReader file = new BufferedReader(new FileReader("wang.dat"));
        PrintWriter out = new PrintWriter(new BufferedWriter(new OutputStreamWriter(System.out)));

        solve(file, out);

        file.close();
        out.close();
    }

    public void solve(BufferedReader file, PrintWriter out) throws IOException {
        int tc = Integer.parseInt(file.readLine());
        while (tc-- > 0) {
            StringTokenizer st = new StringTokenizer(file.readLine());
            int n = Integer.parseInt(st.nextToken());
            int e = Integer.parseInt(st.nextToken());

            HashMap<String, Integer> P = new HashMap<String, Integer>();
            HashMap<String, HashSet<String>> G = new HashMap<String, HashSet<String>>();
            String[] arr = file.readLine().split(" ");
            for (int i = 0; i < n; i++) {
                P.put(arr[i], i);
                G.put(arr[i], new HashSet<String>());
            }

            for (int i = 0; i < e; i++) {
                st = new StringTokenizer(file.readLine());
                String u = st.nextToken();
                String v = st.nextToken();

                HashSet<String> neighbors = G.get(u);
                neighbors.add(v);
                G.put(u, neighbors);
            }

            // Get the strongly connected components using Tarjan's algorithm
            ArrayList<ArrayList<String>> ans = tarjan(G, P);

            PriorityQueue<ArrayList<String>> pq = new PriorityQueue<ArrayList<String>>((l1, l2) -> {
                int comp = -Integer.compare(l1.size(), l2.size());
                if (comp != 0) {
                    return comp;
                }
                for (int i = 0; i < l1.size(); i++) {
                    comp = l1.get(i).compareTo(l2.get(i));
                    if (comp != 0) {
                        return comp;
                    }
                }
                return 0;
            });
            pq.addAll(ans);

            StringBuilder sb = new StringBuilder();
            while (!pq.isEmpty()) {
                ArrayList<String> component = pq.poll();
                Collections.sort(component);

                sb.append('{');
                for (int i = 0; i < component.size(); i++) {
                    sb.append(component.get(i));
                    if (i < component.size() - 1) {
                        sb.append(", ");
                    }
                }
                sb.append("}, ");
            }
            if (sb.length() > 0) {
                sb.setLength(sb.length() - 2);
            }
            out.println(sb.toString());
        }
    }

    private ArrayList<ArrayList<String>> tarjan(HashMap<String, HashSet<String>> G, HashMap<String, Integer> P) {
        int[] disc = new int[P.size()];
        int[] low = new int[P.size()];
        Arrays.fill(disc, -1);
        Arrays.fill(low, -1);

        boolean[] inStack = new boolean[P.size()];
        Stack<String> S = new Stack<String>();

        t = 0;
        ArrayList<ArrayList<String>> ans = new ArrayList<ArrayList<String>>();
        for (String p : P.keySet()) {
            int i = P.get(p);
            if (disc[i] == -1) {
                tarjan(G, P, ans, S, disc, low, inStack, p, i);
            }
        }

        return ans;
    }

    private static int t;

    private void tarjan(HashMap<String, HashSet<String>> G, HashMap<String, Integer> P,
            ArrayList<ArrayList<String>> ans, Stack<String> S, int[] disc, int[] low, boolean[] inStack, String p,
            int i) {
        disc[i] = t;
        low[i] = t;
        t++;
        S.push(p);
        inStack[i] = true;

        for (String q : G.get(p)) {
            int j = P.get(q);
            if (disc[j] == -1) {
                tarjan(G, P, ans, S, disc, low, inStack, q, j);
                low[i] = Math.min(low[i], low[j]);
            } else if (inStack[j]) {
                low[i] = Math.min(low[i], disc[j]);
            }
        }

        if (low[i] == disc[i]) {
            int w = -1;
            ArrayList<String> component = new ArrayList<String>();
            while (w != i) {
                String q = S.pop();
                int j = P.get(q);
                component.add(q);
                inStack[j] = false;
                w = j;
            }
            ans.add(component);
        }
    }
}
