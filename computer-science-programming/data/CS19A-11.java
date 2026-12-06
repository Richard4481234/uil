//Santino - 2019 UIL A Packet - Solution
import java.io.*;
import java.util.*;

public class Santino {
    private static final List<String> directions =
        Arrays.asList("N", "NE", "E", "SE", "S", "SW", "W", "NW");

    public static void solveCase(Scanner scan, int caseNum) throws IOException {
        int n = scan.nextInt();
        int m = scan.nextInt();
        int sourceRow = scan.nextInt();
        int sourceCol = scan.nextInt();
        int endRow = scan.nextInt();
        int endCol = scan.nextInt();
        int[][] grid = new int[n][m];
        int[][] dist = new int[n][m];
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < m; j++) {
                grid[i][j] = directions.indexOf(scan.next());
                dist[i][j] = Integer.MAX_VALUE;
            }
        }

        int[][] moves = {{-1, 0}, {-1, 1}, {0, 1}, {1, 1},
                         {1, 0}, {1, -1}, {0, -1}, {-1, -1}};
        Queue<Integer> q = new LinkedList<>();
        q.add(sourceRow * m + sourceCol);
        dist[sourceRow][sourceCol] = 0;
        while (!q.isEmpty()) {
            int rc = q.poll();
            int r = (rc / m);
            int c = (rc % m);
            int label = grid[r][c];
            int dr = moves[label][0];
            int dc = moves[label][1];

            int sourceDist = dist[r][c];

            for (; 0 <= r && r < n && 0 <= c && c < m; r += dr, c += dc) {
                if (sourceDist + 1 < dist[r][c]) {
                    dist[r][c] = sourceDist + 1;
                    q.add(r * m + c);
                }
            }
        }

        if (dist[endRow][endCol] == Integer.MAX_VALUE) {
            System.out.printf("Case #%d: Lost in the playground%n", caseNum);
        } else {
            System.out.printf("Case #%d: %d%n", caseNum, dist[endRow][endCol]);
        }
    }

    public static void main(String[] args) throws IOException {
        Scanner scan = new Scanner(new File("santino.dat"));
        int T = scan.nextInt();

        for (int caseNum = 1; caseNum <= T; caseNum++) {
            solveCase(scan, caseNum);
        }
    }
}
