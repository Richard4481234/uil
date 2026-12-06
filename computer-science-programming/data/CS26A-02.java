import java.io.*;
import static java.lang.System.*;
import java.lang.*;
import java.util.*;
import java.math.*;
import java.text.*;
public class Angela {
	
	public void run() throws Exception{
		Scanner file = new Scanner(new File("angela.dat"));
		int times = file.nextInt();
		file.nextLine();
		while(times-- > 0) {
			System.out.println(Math.abs(file.nextInt() - file.nextInt()));
			file.nextLine();
		}
	}
	
	public static void main(String[]args)throws Exception{
		new Angela().run();
	}
}
