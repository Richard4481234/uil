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
import java.util.Collection;
import java.util.StringTokenizer;

public class Willson {
    public static void main(String[] args) throws IOException {
        new Willson().run();
    }

    private void run() throws IOException {
        BufferedReader file = new BufferedReader(new FileReader("willson.dat"));
        PrintWriter out = new PrintWriter(new BufferedWriter(new OutputStreamWriter(System.out)));

        solve(file, out);

        file.close();
        out.close();
    }

    private class Point {
        public double x, y;

        public Point(double x, double y) {
            this.x = x;
            this.y = y;
        }
    }

    public void solve(BufferedReader file, PrintWriter out) throws IOException {
        int T = Integer.parseInt(file.readLine());
        while (T-- > 0) {
            int n = Integer.parseInt(file.readLine());

            Point[] points = new Point[n];
            for (int i = 0; i < n; i++) {
                StringTokenizer st = new StringTokenizer(file.readLine());
                points[i] = new Point(Double.parseDouble(st.nextToken()), Double.parseDouble(st.nextToken()));
            }

            ArrayList<Point> convexHull = (ArrayList<Point>) convexHull(points);
            double dist = antipodalDistance(convexHull);
            out.printf("%.4f\n", dist);
        }
    }

    private Collection<Point> convexHull(final Point[] P) {
        Arrays.sort(P, (p, q) -> Double.compare(p.x, q.x));

        // Generate the upper hull
        ArrayList<Point> upperHull = new ArrayList<Point>();
        for (int i = 0; i < P.length; i++) {
            Point p = P[i];
            while (upperHull.size() >= 2
                    && orient(upperHull.get(upperHull.size() - 2), upperHull.get(upperHull.size() - 1), p) > 0) {
                upperHull.remove(upperHull.size() - 1);
            }
            upperHull.add(p);
        }

        // Generate the lower hull
        ArrayList<Point> lowerHull = new ArrayList<Point>();
        for (int i = P.length - 1; i >= 0; i--) {
            Point p = P[i];
            while (lowerHull.size() >= 2
                    && orient(lowerHull.get(lowerHull.size() - 2), lowerHull.get(lowerHull.size() - 1), p) > 0) {
                lowerHull.remove(lowerHull.size() - 1);
            }
            lowerHull.add(p);
        }

        // Combine the two hulls
        ArrayList<Point> hull = new ArrayList<Point>();
        hull.addAll(upperHull);
        // The first point in the lower hull is the last point in the upper hull
        // and the last point in the upper hull is the first in the lower.
        for (int i = 1; i < lowerHull.size() - 1; i++) {
            hull.add(lowerHull.get(i));
        }
        return hull;
    }

    // Rotating Calipers method to find the antipodal points
    private double antipodalDistance(ArrayList<Point> points) {
        int n = points.size();
        int k = 1;

        double currArea = area(points.get(0), points.get(n - 1), points.get(k));
        while (k < n) {
            double nextArea = area(points.get(0), points.get(n - 1), points.get(k + 1));

            if (currArea > nextArea) {
                break;
            }

            k++;
            currArea = nextArea;
        }

        int p = 0;
        int q = k;
        double ansSquared = distanceSquared(points.get(p), points.get(q));
        for (p = 0; p < n; p++) {
            // Advance q as long as distance increases
            while (true) {
                int nextQ = (q + 1) % n;
                double currDist = distanceSquared(points.get(p), points.get(q));
                double nextDist = distanceSquared(points.get(p), points.get(nextQ));
                if (nextDist > currDist) {
                    q = nextQ;
                } else {
                    break;
                }
            }
            double dist = distanceSquared(points.get(p), points.get(q));
            if (dist > ansSquared) {
                ansSquared = dist;
            }
        }

        return Math.sqrt(ansSquared);
    }

    private static double area(Point p, Point q, Point r) {
        return (0.5) * Math.abs(p.x * (q.y - r.y) + q.x * (r.y - p.y) + r.x * (p.y - q.y));
    }

    private static int orient(Point p, Point q, Point r) {
        double v = p.x * (q.y - r.y) + q.x * (r.y - p.y) + r.x * (p.y - q.y);
        return v > 0 ? 1 : v < 0 ? -1 : 0;
    }

    private static double distanceSquared(Point p, Point q) {
        return (q.x - p.x) * (q.x - p.x) + (q.y - p.y) * (q.y - p.y);
    }
}
