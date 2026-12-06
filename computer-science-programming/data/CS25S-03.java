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
public class Annabella {
	
	public void run() throws Exception{
		Scanner file = new Scanner(new File("annabella.dat"));
		int times = file.nextInt();
		file.nextLine();
		while(times-- > 0) {
			int n = file.nextInt(), m = file.nextInt(), days = 0;
			String s = file.nextLine().trim();
			double mass = 0;
			double[] amount = new double[n], rate = new double[n];
			for(int i = 0; i < n; i++) {
				amount[i] = file.nextDouble();
				mass += amount[i];
				if(s.equals("UV")) {
					rate[i] = file.nextDouble();
					file.nextLine();
				}
				else if(s.equals("LED")) {
					file.next();
					rate[i] = file.nextDouble();
					file.nextLine();
				}
				else {
					file.next();
					file.next();
					rate[i] = file.nextDouble();
					file.nextLine();
					
				}
			}
			while(mass < m) {
				mass = 0;
				for(int i = 0; i < n; i++) {
					amount[i] *= rate[i];
					mass += amount[i];
				}
				days++;
			}
			out.println(days);
		}
	}
	
	public static void main(String[]args)throws Exception{
		new Annabella().run();
	}
}
