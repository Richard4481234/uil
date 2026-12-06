/*
 * UIL Computer Science 2025
 * State Packet Solution
 */

import java.util.*;
import java.io.*;
import java.math.*;
import java.lang.*;
import java.awt.*;
public class Amelia {
	public static void main(String[]args) throws Exception {
		new Amelia().run();
	}
	
	public void run()throws Exception{
		Scanner file = new Scanner(new File("amelia.dat"));
		int times = file.nextInt();
		file.nextLine();
		while(times-- > 0) {
			int num = file.nextInt();
			file.nextLine();
			ArrayList<Student> a = new ArrayList<Student>();
			while(num-- > 0) 
				a.add(new Student(file.next(), file.next(), file.nextInt(), file.nextInt(), file.nextInt(), file.nextInt(), file.nextInt(), file.nextInt()));
			Collections.sort(a);
			for(Student s:a)
				System.out.println(s);
			System.out.println("**********");
		}
	}
}
class Student implements Comparable<Student>{
	double att, imp, avg;
	int quiz;
	String first, last;
	
	public Student(String f, String l, int a, int c, int e1, int e2, int e3, int q) {
		quiz = q;
		first = f;
		last = l;
		att = (double)a / c;
		imp = (((double)e2 - e1) + ((double)e3 - e2)) / 2.0;
		avg = (e1 + e2 + e3) / 3.0;
	}
	
	public int compareTo(Student s) {
		if(Math.abs(att - s.att) > 1e-6)return Double.compare(s.att, att);
		if(Math.abs(imp - s.imp) > 1e-6)return Double.compare(s.imp, imp);
		if(quiz != s.quiz)return s.quiz - quiz;
		if(!last.equals(s.last))return last.compareTo(s.last);
		return first.compareTo(s.first);
	}
	
	public String toString() {
		return first + " " + last + " " + String.format("%.2f",avg);
	}
}
