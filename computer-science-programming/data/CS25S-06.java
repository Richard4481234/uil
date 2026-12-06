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
public class Holden {
	
	double[][] cords;
	
	public void run() throws Exception{
		Scanner file = new Scanner(new File("holden.dat"));
		int t = file.nextInt(), s = file.nextInt(), b = file.nextInt();
		double[][] con = new double[s][s];
		ArrayList<String> names = new ArrayList<String>();
		cords = new double[s][3];
		for(int i = 0; i < s; i++){
			String name = file.next();
			cords[i][0] = file.nextDouble();
			cords[i][1] = file.nextDouble();
			cords[i][2] = file.nextDouble();
			file.nextLine();
			names.add(name);
		}
		
		for(int i = 0; i < s; i++) 
			for(int j = 0; j < s; j++) 
				con[i][j] = con[j][i] = dist(i, j);
		
		while(b-- > 0) {
			int a = names.indexOf(file.next());
			int c = names.indexOf(file.nextLine().trim());
			con[a][c] = con[c][a] = -1;
		}
		//System.out.println(Arrays.deepToString(con));
		//Need a to add a dimension 
		while(t-- > 0) {
			int start = names.indexOf(file.next());
			int end = names.indexOf(file.next());
			int curr = file.nextInt();
			file.nextLine();
			//System.out.println(curr);
			Queue<Object> qu = new LinkedList<Object>();
			double min = Double.MAX_VALUE;
			double[] smat = new double[s];
			Arrays.fill(smat, Double.MAX_VALUE);
			qu.add(start);
			qu.add(0.0);
			qu.add((double)curr);
			while(!qu.isEmpty()) {
				int cur = (int)(qu.poll());
				double dist = (double)(qu.poll());
				double fuel = (double)(qu.poll());
				if(fuel < 0)continue;
				if(cur == end) {
					min = Math.min(min, dist);
					smat[cur] = Math.min(dist, smat[cur]);
					continue;
				}
				if(smat[cur] <= dist)continue;
				//System.out.println(cur+":"+dist+":"+fuel);
				smat[cur] = dist;
				for(int i = 0; i < s; i++) {
					if(con[i][cur] == -1 || i == cur)continue;
					qu.add(i);
					qu.add(dist + con[i][cur]);
					qu.add(fuel - con[i][cur]);
				}
			}
			//System.out.println(Arrays.toString(smat));
			if(min == Double.MAX_VALUE)
				System.out.println("Stuck in the Slow Zone.");
			else
				System.out.printf("%,.2f%n",min);
		}
	}
	
	public double dist(int one, int two) {
		return Math.sqrt(Math.pow(cords[one][0] - cords[two][0], 2) + 
				Math.pow(cords[one][1] - cords[two][1], 2) + 
				Math.pow(cords[one][2] - cords[two][2], 2));
	}
	
	public static void main(String[]args)throws Exception{
		new Holden().run();
	}
}