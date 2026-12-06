import java.io.*;
import static java.lang.System.*;
import java.lang.*;
import java.util.*;
import java.math.*;
import java.text.*;
public class Wyatt {
	
	boolean [][] smat;
	char [][] mat;
	
	public void run() throws Exception{
		Scanner file = new Scanner(new File("wyatt.dat"));
		int times = file.nextInt();
		file.nextLine();
		while(times-- > 0) {
			int rr = file.nextInt(), cc = file.nextInt();
			int sr = -1, sc = -1, er = -1, ec = -1;
			file.nextLine();
			smat = new boolean[rr][cc];
			mat = new char[rr][cc];
			for(int r = 0; r < rr; r++) {
				mat[r] = file.nextLine().trim().toCharArray();
				for(int c = 0; c < cc; c++) {
					if(mat[r][c] == 'T') {
						sr = r;
						sc = c;
					}
					if(mat[r][c] == 'P') {
						er = r;
						ec = c;
					}
				}
			}
			solve(sr, sc);
			if(er != -1 && ec != -1 && smat[er][ec])
				System.out.println("PHForestry");
			else
				System.out.println("No Can Do");
		}
	}
	
	public void solve(int r, int c) {
		if(r < 0 || c < 0 || r >= mat.length || c >= mat[r].length ||
				smat[r][c] || "^o~".contains(""+mat[r][c])) return;
		smat[r][c] = true;
		solve(r - 1, c);
		solve(r + 1, c);
		solve(r, c - 1);
		solve(r, c + 1);
	}
	
	public static void main(String[]args)throws Exception{
		new Wyatt().run();
	}
}
