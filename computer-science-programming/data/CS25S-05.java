/*
 * UIL Computer Science 2025
 * State Packet Solution
 */

import java.io.*;
import static java.lang.System.*;
import java.lang.*;
import java.util.*;
import java.math.*;
import java.text.*;
public class Heidi {
	
	public void run() throws Exception{
		Scanner file = new Scanner(new File("heidi.dat"));
		int times = file.nextInt();
		file.nextLine();
		while(times-- > 0) {
			int n = file.nextInt(), c = file.nextInt();
			file.nextLine();
			String[] v = file.nextLine().trim().split(" ");
			String[] w = file.nextLine().trim().split(" ");
			int[] val = new int[n], wt = new int[n];
			for(int i = 0; i < n; i++) {
				val[i] = Integer.parseInt(v[i]);
				wt[i] = Integer.parseInt(w[i]);
			}
			solve(c, wt, val, n);
		}
	}
	
	void solve(int W, int wt[], int val[], int n)
	{
		int i, w;
		int K[][] = new int[n + 1][W + 1];
		for (i = 0; i <= n; i++) {
			for (w = 0; w <= W; w++) {
				if (i == 0 || w == 0)
				   K[i][w] = 0;
				else if (wt[i - 1] <= w)
				   K[i][w] = Math.max(val[i - 1] + K[i - 1][w - wt[i - 1]], K[i - 1][w]);
				else
				   K[i][w] = K[i - 1][w];
			}
		}
		int res = K[n][W];
		System.out.print(res+": ");
		w = W;
		ArrayList<Integer> o = new ArrayList<Integer>();
		for (i = n; i > 0 && res > 0; i--) {
			if (res == K[i - 1][w])
				continue;
			else {
				o.add((i));
				res = res - val[i - 1];
				w = w - wt[i - 1];
			}
		}
		Collections.sort(o);
		System.out.println(o.isEmpty()?"None" :o.toString().replaceAll("[\\[\\],]+",""));
	}
	
	public static void main(String[]args)throws Exception{
		new Heidi().run();
	}
}
