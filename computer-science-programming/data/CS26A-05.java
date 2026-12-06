import java.io.File;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Scanner;

import static java.lang.System.out;

public class Ren {
    public static void main(String[] args) {
        try {
            Scanner sc = new Scanner(new File("ren_student.dat"));
            ArrayList<Student> students = new ArrayList<>();
            while (sc.hasNext()) {
                String fname = sc.next();
                String lname = sc.next();
                int right = sc.nextInt();
                int wrong = sc.nextInt();
                students.add(new Student(fname,lname,calcScore(right,wrong)));
            }
            Collections.sort(students);
            Collections.reverse(students);
            out.println("------------------------------");
            out.println(String.format("   %-4s %22s","Name","Score"));
            for(int i = 1; i <= 6; i++)
                out.println(String.format("%d. %-23s% 4d",i,students.get(i-1).getName(),students.get(i-1).getScore()));
            out.println("------------------------------");


        } catch (Exception e){
            out.println("Somethinmg went wrong");
        }


    }
    public static int calcScore(int r, int w){
        return r * 6 - w * 2;
    }
}
class Student implements Comparable<Student> {
    public int compareTo(Student o) {
        if (score > o.score)
            return 1;
        else if (score < o.score)
            return -1;
        else if(lname.compareTo(o.lname)>0)
            return -1;
        else if(lname.compareTo(o.lname)<0)
            return 1;
        else if(fname.compareTo(o.fname)>0)
            return -1;
        else if(fname.compareTo(o.fname)<0)
            return 1;
        return 0;
    }
    public boolean equals(Student o) {
        return this.compareTo(o)==0;
    }
    private String lname;
    String fname;
    int score;
    public Student(String fname, String lname, int score) {
        this.fname = fname;
        this.lname = lname;
        this.score = score;
    }
    public String getName() {
        return lname + ", " + fname;
    }
    public int getScore() {
        return score;
    }
}
