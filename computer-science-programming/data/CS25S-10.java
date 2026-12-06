/*
 * UIL Computer Science 2025
 * State Packet Solution
 */

import java.io.File;
import java.io.FileNotFoundException;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.Scanner;

public class Nate {
    public static void main(String[] args) throws FileNotFoundException {
        Scanner kb = new Scanner(new File("nate.dat"));

        int N = kb.nextInt(); kb.nextLine();

        double [][] towns = new double[N][2];

        for(int i = 0; i < N; i++) {
            String [] coordinates = kb.nextLine().split(",");
            double x = Double.parseDouble(coordinates[0]);
            double y = Double.parseDouble(coordinates[1]);
            towns[i][0] = x;
            towns[i][1] = y;
        }
        ArrayList<Edge> graphEdges = new ArrayList<>();

        for(int x = 0; x < N; x++) {
            for(int y = x + 1; y < N; y++) {
                double dist = Math.hypot(towns[x][0] - towns[y][0], towns[x][1] - towns[y][1]);
                graphEdges.add(new Edge(x, y, dist));
            }
        }
        graphEdges.sort(Comparator.comparingDouble((Edge o) -> o.wt));
        kruskals(N, graphEdges);
    }

    public static void kruskals(int V, ArrayList<Edge> edges) {
        int j = 0;
        int noOfEdges = 0;

        Subset [] subsets = new Subset[V];
        Edge [] results = new Edge[V];

        for (int i = 0; i < V; i++) {
            subsets[i] = new Subset(i, 0);
        }

        // Number of edges to be taken is equal to V-1
        while (noOfEdges < V - 1) {

            // Pick the smallest edge. And increment
            // the index for next iteration
            Edge nextEdge = edges.get(j);
            int x = findRoot(subsets, nextEdge.src);
            int y = findRoot(subsets, nextEdge.dst);

            // If including this edge doesn't cause cycle,
            // include it in result and increment the index
            // of result for next edge
            if (x != y) {
                results[noOfEdges] = nextEdge;
                union(subsets, x, y);
                noOfEdges++;
            }
            j++;
        }

        double minCost = 0;
        for (int i = 0; i < noOfEdges; i++) {
            minCost += results[i].wt;
        }
        System.out.printf("%,.2f miles of road are required.%n", minCost);
    }

    // Function to find parent of a set
    private static int findRoot(Subset[] subsets, int i) {
        if (subsets[i].parent == i)
            return subsets[i].parent;

        subsets[i].parent
                = findRoot(subsets, subsets[i].parent);
        return subsets[i].parent;
    }

    // Function to unite two disjoint sets
    private static void union(Subset[] subsets, int x, int y) {
        int rootX = findRoot(subsets, x);
        int rootY = findRoot(subsets, y);

        if (subsets[rootY].rank < subsets[rootX].rank) {
            subsets[rootY].parent = rootX;
        }
        else if (subsets[rootX].rank
                < subsets[rootY].rank) {
            subsets[rootX].parent = rootY;
        }
        else {
            subsets[rootY].parent = rootX;
            subsets[rootX].rank++;
        }
    }
}

class Edge {
    int src;
    int dst;
    double wt;

    public Edge(int source, int dest, double weight) {
        src = source;
        dst = dest;
        wt = weight;
    }
}

class Subset {
    int parent, rank;

    public Subset(int parent, int rank) {
        this.parent = parent;
        this.rank = rank;
    }
}