//UIL State 2019 - Sample Solution
import static java.lang.System.out;
import java.util.*;
import java.io.*;

public class Amber{

	public static void main(String[] args) throws IOException{
		Scanner file=new Scanner(new File("amber_s.dat"));
		int n=file.nextInt();
		for(int x=1;x<=n;x++) {
			double total=0.0;
			int lifts=file.nextInt();
			for(int y=1;y<=lifts;y++) {
				double d=file.nextDouble();
				double a=file.nextDouble();
				double altitude=d*Math.sin(Math.toRadians(a));
				total+=altitude;
			}
			out.println("Run #"+x+" "+Math.round(total)+" meters.");
		}
	}
}
