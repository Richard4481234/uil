//UIL State 2019 - Sample Solution
import static java.lang.System.out;
import java.util.*;
import java.io.*;
public class Luis {
	static ArrayList<ArrayList<Double>> course_grades=new ArrayList<ArrayList<Double>>();
	static ArrayList<Student> all_students=new ArrayList<Student>();
	public static void main(String[] args) throws IOException{
		Scanner file=new Scanner(new File("luis.dat"));		
		for(int x=0;x<10;x++)
			course_grades.add(new ArrayList<Double>());
		processGrades(file);
		Collections.sort(all_students);
		printStudentGrades();
		out.println("********************");
		printCourseGrades();
		file.close();
	}
	
	public static void printStudentGrades() {
		for(Student s:all_students)
			out.printf("%s %s %1.3f\n",s.getFirst(),s.getLast(),s.getAverage());
	}
	
	public static void processGrades(Scanner file) {
		while(file.hasNextLine()) {
			Scanner line=new Scanner(file.nextLine());
			line.useDelimiter(",");
			Student student=null;
			while(line.hasNext()) {
				String first=line.next();
				String last=line.next();
				student=new Student(first,last);
				for(int i=1;i<=10;i++) {
					String grade=line.next();
					student.addGrade(grade);
					addCourseGrade(i-1,grade);
				}
			}
			all_students.add(student);
			line.close();
		}		
	}
	
	public static void addCourseGrade(int i,String grade) {
		if(!grade.equals("NA")) {
			Double g=Double.parseDouble(grade);
			course_grades.get(i).add(g);
		}
	}
	
	public static void printCourseGrades() {
		for(int i=0;i<10;i++) {
			double total=0;
			for(Double g:course_grades.get(i))
				total+=g;
			double avg=total/course_grades.get(i).size();
			switch(i) {
			case 0:out.print("Algebra ");break;
			case 1:out.print("Calculus ");break;
			case 2:out.print("Computer Science ");break;
			case 3:out.print("Economics ");break;
			case 4:out.print("English ");break;
			case 5:out.print("Geometry ");break;
			case 6:out.print("Government ");break;
			case 7:out.print("Spanish ");break;
			case 8:out.print("U.S. History ");break;
			case 9:out.print("World History ");break;
			}
			out.printf("%1.3f\n", avg);
		}
	}
	
	public static class Student implements Comparable<Student>{

		private String first,last;
		private double count,total;
		
		public Student(String first,String last) {
			this.first=first;
			this.last=last;
		}
		
		public void addGrade(String grade) {
			double g=0.0;
			try {
				g=Double.parseDouble(grade);
				count++;
				total+=g;
			}
			catch(NumberFormatException e) {}			
		}
		
		public double getAverage() {
			return total/count;
		}		
		
		public String getFirst() {
			return first;
		}

		public String getLast() {
			return last;
		}

		public int compareTo(Student student) {
			if(last.compareTo(student.getLast())<0)
				return -1;
			else if(last.compareTo(student.getLast())>0)
				return 1;
			else if(first.compareTo(student.getFirst())<0)
				return -1;
			else if(first.compareTo(student.getFirst())>0)
				return 1;			
			return 0;
		}		
	}
}
