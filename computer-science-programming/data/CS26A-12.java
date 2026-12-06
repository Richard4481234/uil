import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.FileReader;
import java.io.IOException;
import java.io.OutputStreamWriter;
import java.io.PrintWriter;
import java.util.ArrayList;
import java.util.StringTokenizer;

public class Aline {
    public static void main(String[] args) throws IOException {
        new Aline().run();
    }

    private void run() throws IOException {
        BufferedReader file = new BufferedReader(new FileReader("aline.dat"));
        PrintWriter out = new PrintWriter(new BufferedWriter(new OutputStreamWriter(System.out)));

        solve(file, out);

        file.close();
        out.close();
    }

    private static final int SIZE = 'z' - 'a' + 1;

    private class Node {
        private Node[] child;

        public Node() {
            this.child = new Node[SIZE];
        }
    }

    private ArrayList<Integer>[] graph;
    private boolean[] visited;
    private char[] chars;
    private int n;

    @SuppressWarnings("unchecked")
    public void solve(BufferedReader file, PrintWriter out) throws IOException {
        n = Integer.parseInt(file.readLine());
        chars = file.readLine().toCharArray();

        graph = new ArrayList[n];
        for (int i = 0; i < n - 1; i++) {
            StringTokenizer st = new StringTokenizer(file.readLine());
            int u = Integer.parseInt(st.nextToken());
            int v = Integer.parseInt(st.nextToken());

            ArrayList<Integer> E1 = graph[u];
            if (E1 == null) {
                E1 = new ArrayList<Integer>();
                graph[u] = E1;
            }
            E1.add(v);

            ArrayList<Integer> E2 = graph[v];
            if (E2 == null) {
                E2 = new ArrayList<Integer>();
                graph[v] = E2;
            }
            E2.add(u);
        }

        head = new Node();
        for (int u = 0; u < n; u++) {
            visited = new boolean[n];
            dfs(head, u);
        }
        out.println(count);
    }

    private Node head;
    private int count;

    private void dfs(Node curr, int idx) {
        visited[idx] = true;
        char currChar = chars[idx];

        int pos = currChar - 'a';
        if (curr.child[pos] == null) {
            count++;
            curr.child[pos] = new Node();
        }

        for (int v : graph[idx]) {
            if (!visited[v]) {
                dfs(curr.child[pos], v);
            }
        }
    }
}