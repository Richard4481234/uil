import java.io.File;
import java.io.IOException;
import java.util.*;

/*
 * Program Name: George.java
 * Input File: george.dat
 *
 * Computes the shortest valid route for George's truck using
 * only roads whose weight limit supports the truck.
 */
public class George {

    // Edge in adjacency list
    private static class Edge {
        int to;
        int dist;

        Edge(int to, int dist) {
            this.to = to;
            this.dist = dist;
        }
    }

    // Node for priority queue (Dijkstra)
    private static class Node implements Comparable<Node> {
        int id;
        int dist;

        Node(int id, int dist) {
            this.id = id;
            this.dist = dist;
        }

        public int compareTo(Node other) {
            return Integer.compare(this.dist, other.dist);
        }
    }

    // Helper to map location names to integer IDs
    private static class NameMapper {
        Map<String, Integer> map = new HashMap<>();
        int nextId = 0;

        int getId(String name) {
            Integer id = map.get(name);
            if (id == null) {
                id = nextId++;
                map.put(name, id);
            }
            return id;
        }

        int size() {
            return nextId;
        }
    }

    public static void main(String[] args) throws IOException {
        Scanner in = new Scanner(new File("george.dat"));

        int n = in.nextInt(); // number of scenarios

        for (int scenario = 0; scenario < n; scenario++) {
            int r = in.nextInt(); // number of roads
            int w = in.nextInt(); // truck weight

            String startName = in.next();
            String endName = in.next();

            NameMapper mapper = new NameMapper();

            int startId = mapper.getId(startName);
            int endId = mapper.getId(endName);

            // Store roads so we can build the graph after we know all locations
            String[] A = new String[r];
            String[] B = new String[r];
            int[] D = new int[r];
            int[] L = new int[r];

            for (int i = 0; i < r; i++) {
                A[i] = in.next();
                B[i] = in.next();
                D[i] = in.nextInt();
                L[i] = in.nextInt();

                // Register locations
                mapper.getId(A[i]);
                mapper.getId(B[i]);
            }

            int numNodes = mapper.size();

            // Build adjacency list, using only roads that support weight w
            List<List<Edge>> graph = new ArrayList<>();
            for (int i = 0; i < numNodes; i++) {
                graph.add(new ArrayList<Edge>());
            }

            for (int i = 0; i < r; i++) {
                if (w <= L[i]) {
                    int u = mapper.map.get(A[i]);
                    int v = mapper.map.get(B[i]);
                    int d = D[i];

                    graph.get(u).add(new Edge(v, d));
                    graph.get(v).add(new Edge(u, d)); // bidirectional
                }
            }

            // Run Dijkstra from startId to endId
            final int INF = Integer.MAX_VALUE / 2;
            int[] dist = new int[numNodes];
            boolean[] visited = new boolean[numNodes];

            Arrays.fill(dist, INF);
            dist[startId] = 0;

            PriorityQueue<Node> pq = new PriorityQueue<>();
            pq.add(new Node(startId, 0));

            while (!pq.isEmpty()) {
                Node cur = pq.poll();
                int u = cur.id;

                if (visited[u]) continue;
                visited[u] = true;

                // Optional early exit: once we permanently set endId, we are done
                if (u == endId) break;

                for (Edge e : graph.get(u)) {
                    int v = e.to;
                    int nd = dist[u] + e.dist;

                    if (nd < dist[v]) {
                        dist[v] = nd;
                        pq.add(new Node(v, nd));
                    }
                }
            }

            if (dist[endId] == INF) {
                System.out.println("No route possible");
            } else {
                System.out.println("Shortest distance: " + dist[endId]);
            }
        }

        in.close();
    }
}
