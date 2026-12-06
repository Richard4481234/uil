//UIL State 2019 - Sample Solution
import static java.lang.System.*;
import java.awt.Point;
import java.io.*;
import java.util.*;

public class Kayla {
	static int dir = 0;
	public static void main(String[] args) throws FileNotFoundException {
		Scanner data = new Scanner(new File("kayla.dat"));
		int N = data.nextInt();
		for (int n = 1; n <= N; n++) {
			int R = data.nextInt();
			int C = data.nextInt();
			char lr = data.next().charAt(0);
			int r1 = data.nextInt();
			int c1 = data.nextInt();
			int r2 = data.nextInt();
			int c2 = data.nextInt();
			data.nextLine();
			char [][] maze = new char[R+1][C+1];
			for (int r = 1; r <= R; r++) {
				for (int c = 1; c <= C; c++) {
					maze[r][c] = data.next().charAt(0);
				}
				data.nextLine();  // disposes of newline
			}
			if (r1 == 1) dir = 3;  // down
			else if (r1 == R) dir = 1; // up
			else if (c1 == 1) dir = 2; // right
			else dir = 4; // left
			Point curpos = new Point(r1,c1);
			Point endpos = new Point(r2,c2);
			while (!curpos.equals(endpos)) {
				if (maze[curpos.x][curpos.y] == 'O') 
					maze[curpos.x][curpos.y] = 'I';
				else 
					maze[curpos.x][curpos.y] = 'X';
				out.printf("(%d,%d)\n", curpos.x, curpos.y);
				if (lr == 'L') curpos = moveL(maze, curpos);
				else curpos = moveR(maze, curpos);
			}
			out.printf("(%d,%d)\n", curpos.x, curpos.y);
			out.println("-------");
		}
		data.close();
	}
	
	static Point moveL(char [][] m, Point pos) {
		Point nextpos = null;
		switch (dir) {
		case 1:  // up
			if (m[pos.x][pos.y-1] != 'X') {
				dir = 4;
				nextpos = new Point(pos.x, pos.y-1);
			} else if (m[pos.x-1][pos.y] != 'X') {
				nextpos = new Point(pos.x-1, pos.y);
			} else if (m[pos.x][pos.y+1] != 'X') {
				dir = 2;
				nextpos = new Point(pos.x, pos.y+1);
			} else { // return to previous position
				m[pos.x][pos.y] = 'X';
				nextpos = new Point(pos.x+1, pos.y);
				dir = 3;
			}
			break;
		case 2:  // right
			if (m[pos.x-1][pos.y] != 'X') {
				dir = 1;
				nextpos = new Point(pos.x-1, pos.y);
			} else if (m[pos.x][pos.y+1] != 'X') {
				nextpos = new Point(pos.x, pos.y+1);
			} else if (m[pos.x+1][pos.y] != 'X') {
				dir = 3;
				nextpos = new Point(pos.x+1, pos.y);
			} else { // return to previous position
				m[pos.x][pos.y] = 'X';
				nextpos = new Point(pos.x, pos.y-1);
				dir = 4;
			}
			break;
		case 3:  // down
			if (m[pos.x][pos.y+1] != 'X') {
				dir = 2;
				nextpos = new Point(pos.x, pos.y+1);
			} else if (m[pos.x+1][pos.y] != 'X') {
				nextpos = new Point(pos.x+1, pos.y);
			} else if (m[pos.x][pos.y-1] != 'X') {
				dir = 4;
				nextpos = new Point(pos.x, pos.y-1);
			} else { // return to previous position
				m[pos.x][pos.y] = 'X';
				nextpos = new Point(pos.x-1, pos.y);
				dir = 1;
			}
			break;
		case 4:  // left
			if (m[pos.x+1][pos.y] != 'X') {
				dir = 3;
				nextpos = new Point(pos.x+1, pos.y);
			} else if (m[pos.x][pos.y-1] != 'X') {
				nextpos = new Point(pos.x, pos.y-1);
			} else if (m[pos.x-1][pos.y] != 'X') {
				dir = 1;
				nextpos = new Point(pos.x-1, pos.y);
			} else { // return to previous position
				m[pos.x][pos.y] = 'X';
				nextpos = new Point(pos.x, pos.y+1);
				dir = 2;
			}
			break;
			default: out.println("ERROR in moveL switch!!");
		}
		return nextpos;
	}

	static Point moveR(char [][] m, Point pos) {
		Point nextpos = null;
		switch (dir) {
		case 1:  // up
			if (m[pos.x][pos.y+1] != 'X') {
				dir = 2;
				nextpos = new Point(pos.x, pos.y+1);
			} else if (m[pos.x-1][pos.y] != 'X') {
				nextpos = new Point(pos.x-1, pos.y);
			} else if (m[pos.x][pos.y-1] != 'X') {
				dir = 4;
				nextpos = new Point(pos.x, pos.y-1);
			} else { // return to previous position
				m[pos.x][pos.y] = 'X';
				nextpos = new Point(pos.x+1, pos.y);
				dir = 3;
			}
			break;
		case 2:  // right
			if (m[pos.x+1][pos.y] != 'X') {
				dir = 3;
				nextpos = new Point(pos.x+1, pos.y);
			} else if (m[pos.x][pos.y+1] != 'X') {
				nextpos = new Point(pos.x, pos.y+1);
			} else if (m[pos.x-1][pos.y] != 'X') {
				dir = 1;
				nextpos = new Point(pos.x-1, pos.y);
			} else { // return to previous position
				m[pos.x][pos.y] = 'X';
				nextpos = new Point(pos.x, pos.y-1);
				dir = 4;
			}
			break;
		case 3:  // down
			if (m[pos.x][pos.y-1] != 'X') {
				dir = 4;
				nextpos = new Point(pos.x, pos.y-1);
			} else if (m[pos.x+1][pos.y] != 'X') {
				nextpos = new Point(pos.x+1, pos.y);
			} else if (m[pos.x][pos.y+1] != 'X') {
				dir = 2;
				nextpos = new Point(pos.x, pos.y+1);
			} else { // return to previous position
				m[pos.x][pos.y] = 'X';
				nextpos = new Point(pos.x-1, pos.y);
				dir = 1;
			}
			break;
		case 4:  // left
			if (m[pos.x-1][pos.y] != 'X') {
				dir = 1;
				nextpos = new Point(pos.x-1, pos.y);
			} else if (m[pos.x][pos.y-1] != 'X') {
				nextpos = new Point(pos.x, pos.y-1);
			} else if (m[pos.x+1][pos.y] != 'X') {
				dir = 3;
				nextpos = new Point(pos.x+1, pos.y);
			} else { // return to previous position
				m[pos.x][pos.y] = 'X';
				nextpos = new Point(pos.x, pos.y+1);
				dir = 2;
			}
			break;
			default: out.println("ERROR in moveR switch!!");
		}
		return nextpos;
	}
}
